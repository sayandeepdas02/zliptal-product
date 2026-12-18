import crypto from 'node:crypto';
import type { CompanyProfileDto, UpdateCompanyInput } from '../../lib/shared';
import type { HydratedDocument } from 'mongoose';
import { AccountModel, type AccountDoc } from '../models/account.model';
import { WorkspaceModel } from '../models/workspace.model';
import { CareersPageModel } from '../models/careers-page.model';
import { accountRepository } from '../repositories/account.repository';
import { auditService } from './audit.service';
import { conflict, forbidden, notFound } from '../utils/errors';
import { assertValidImage } from '../utils/file-validation';
import { getStorageProvider } from '../integrations';

type AccountRow = HydratedDocument<AccountDoc>;

/** What candidates see: never the workspace's own (internal) name or logo. */
export interface CompanyProfile {
  name: string;
  logoUrl: string | null;
  careersSlug: string | null;
}

const isDup = (err: unknown) => typeof err === 'object' && err !== null && (err as { code?: number }).code === 11000;

/**
 * Accounts that predate the company profile have no `company.initializedAt`. The first read
 * adopts what they publicly show today, so nothing visibly changes for them, and freezes it:
 *  - name: the account's name (the company they signed up with)
 *  - logo: the first workspace's logo
 *  - careers URL: the slug of the workspace that has the published careers page (else the first
 *    workspace with a slug); the other workspaces' slugs become aliases so old links keep working
 *  - careers workspace: the workspace whose careers-page content is the account's page
 * Atomic (only the caller that sees `initializedAt: null` wins) and idempotent.
 */
async function ensure(account: AccountRow): Promise<AccountRow> {
  if (account.company?.initializedAt) return account;

  const workspaces = await WorkspaceModel.find({ accountId: account._id }).sort({ _id: 1 });
  const pages = workspaces.length
    ? await CareersPageModel.find({ workspaceId: { $in: workspaces.map((w) => w._id) } }).select('workspaceId published').lean()
    : [];
  const published = new Set(pages.filter((p) => p.published).map((p) => String(p.workspaceId)));
  const withPage = new Set(pages.map((p) => String(p.workspaceId)));
  const home =
    workspaces.find((w) => published.has(String(w._id))) ??
    workspaces.find((w) => w.careersSlug) ??
    workspaces.find((w) => withPage.has(String(w._id))) ??
    workspaces[0] ??
    null;

  const slugs = [...new Set(workspaces.map((w) => w.careersSlug).filter((s): s is string => Boolean(s)))];
  const primary = home?.careersSlug ?? slugs[0] ?? null;
  const company = {
    name: account.company?.name || account.name,
    logoUrl: account.company?.logoUrl ?? workspaces.find((w) => w.logoUrl)?.logoUrl ?? null,
    careersSlug: primary,
    careersSlugAliases: slugs.filter((s) => s !== primary),
    careersWorkspaceId: home?._id ?? null,
    initializedAt: new Date(),
  };

  const filter = { _id: account._id, 'company.initializedAt': null };
  try {
    await AccountModel.updateOne(filter, { $set: { company } });
  } catch (err) {
    if (!isDup(err)) throw err;
    // The slug is already another account's (a legacy clash). Adopt everything else; the slugs become aliases.
    await AccountModel.updateOne(filter, { $set: { company: { ...company, careersSlug: null, careersSlugAliases: slugs } } });
  }
  return (await AccountModel.findById(account._id)) ?? account;
}

async function accountOf(workspaceId: string): Promise<AccountRow> {
  const account = await accountRepository.ensureForWorkspace(workspaceId);
  if (!account) throw notFound('Account not found');
  return ensure(account);
}

function profileOf(account: AccountRow): CompanyProfile {
  return {
    name: account.company?.name || account.name,
    logoUrl: account.company?.logoUrl ?? null,
    careersSlug: account.company?.careersSlug ?? null,
  };
}

function assertOwner(account: AccountRow, userId: string) {
  if (String(account.ownerUserId) !== userId) throw forbidden('Only the account admin can change company details');
}

export const companyService = {
  /** The public identity for a workspace's account. Used everywhere a candidate sees the company. */
  async forWorkspace(workspaceId: string): Promise<CompanyProfile> {
    return profileOf(await accountOf(workspaceId));
  },

  /** The account and its public identity, for callers that need both. */
  async resolveWorkspace(workspaceId: string) {
    const account = await accountOf(workspaceId);
    return { account, company: profileOf(account) };
  },

  /** The workspace that holds the account's careers-page content; every workspace's builder edits this one. */
  async careersWorkspaceId(workspaceId: string): Promise<string> {
    const account = await accountOf(workspaceId);
    const home = account.company?.careersWorkspaceId;
    if (home) {
      const exists = await WorkspaceModel.exists({ _id: home, accountId: account._id });
      if (exists) return String(home);
    }
    const first = await WorkspaceModel.findOne({ accountId: account._id }).sort({ _id: 1 }).select('_id');
    const id = first ? String(first._id) : workspaceId;
    await AccountModel.updateOne({ _id: account._id }, { $set: { 'company.careersWorkspaceId': id } });
    return id;
  },

  /** Every workspace id of the account (a company's careers page lists jobs from all of them). */
  async workspaceIds(accountId: unknown): Promise<string[]> {
    const rows = await WorkspaceModel.find({ accountId }).select('_id').lean();
    return rows.map((w) => String(w._id));
  },

  async get(workspaceId: string, userId: string): Promise<CompanyProfileDto> {
    const account = await accountOf(workspaceId);
    return { ...profileOf(account), canEdit: String(account.ownerUserId) === userId };
  },

  async update(workspaceId: string, actorId: string, input: UpdateCompanyInput): Promise<CompanyProfileDto> {
    const account = await accountOf(workspaceId);
    assertOwner(account, actorId);
    const set: Record<string, unknown> = {};
    if (input.name !== undefined) set['company.name'] = input.name;
    if (input.logoUrl !== undefined) set['company.logoUrl'] = input.logoUrl || null;
    const updated = Object.keys(set).length ? await AccountModel.findByIdAndUpdate(account._id, { $set: set }, { new: true }) : account;
    await auditService.log({
      workspaceId,
      userId: actorId,
      action: 'company.updated',
      resourceType: 'account',
      resourceId: String(account._id),
      metadata: set,
    });
    return { ...profileOf(updated ?? account), canEdit: true };
  },

  async uploadLogo(
    workspaceId: string,
    actorId: string,
    file: { buffer: Buffer; originalname: string; mimetype: string },
  ): Promise<CompanyProfileDto> {
    const account = await accountOf(workspaceId);
    assertOwner(account, actorId);
    const ext = assertValidImage(file.buffer);
    const storage = getStorageProvider();
    const ref = await storage.upload({
      key: `company-logos/${String(account._id)}/${crypto.randomBytes(8).toString('hex')}.${ext}`,
      body: file.buffer,
      contentType: file.mimetype,
      fileName: file.originalname,
    });
    return this.update(workspaceId, actorId, { logoUrl: storage.getPublicUrl(ref.storageKey) });
  },

  /** A slug is taken when another account uses it (current or alias), or another account's workspace still carries it. */
  async slugTaken(slug: string, accountId: unknown): Promise<boolean> {
    const otherAccount = await AccountModel.exists({
      _id: { $ne: accountId },
      $or: [{ 'company.careersSlug': slug }, { 'company.careersSlugAliases': slug }],
    });
    if (otherAccount) return true;
    const legacy = await WorkspaceModel.findOne({ careersSlug: slug, accountId: { $ne: accountId } }).select('_id').lean();
    return legacy != null;
  },

  async checkSlug(workspaceId: string, userId: string, slug: string): Promise<{ available: boolean }> {
    const account = await accountOf(workspaceId);
    assertOwner(account, userId);
    return { available: !(await this.slugTaken(slug, account._id)) };
  },

  async setSlug(workspaceId: string, actorId: string, slug: string): Promise<{ slug: string }> {
    const account = await accountOf(workspaceId);
    assertOwner(account, actorId);
    const current = account.company?.careersSlug ?? null;
    if (current === slug) return { slug };
    if (await this.slugTaken(slug, account._id)) throw conflict('That careers URL is already taken');

    // The old URL keeps working (and redirects here), so links already shared don't break.
    const aliases = [...new Set([...(account.company?.careersSlugAliases ?? []), ...(current ? [current] : [])])].filter((s) => s !== slug);
    try {
      await AccountModel.updateOne({ _id: account._id }, { $set: { 'company.careersSlug': slug, 'company.careersSlugAliases': aliases } });
    } catch (err) {
      if (isDup(err)) throw conflict('That careers URL is already taken');
      throw err;
    }
    await auditService.log({ workspaceId, userId: actorId, action: 'careers.slug_set', resourceType: 'account', resourceId: String(account._id), metadata: { slug, previous: current } });
    return { slug };
  },

  /**
   * The account behind a public careers URL, matching its current slug or an alias. Accounts that
   * predate the company profile are found through the workspace that carried the slug, and adopted.
   * Returns the account and whether `slug` is the canonical one (an alias should redirect to it).
   */
  async findBySlug(slug: string): Promise<{ account: AccountRow; canonical: boolean } | null> {
    let account = await AccountModel.findOne({
      mergedIntoAccountId: null,
      $or: [{ 'company.careersSlug': slug }, { 'company.careersSlugAliases': slug }],
    });
    if (!account) {
      const legacy = await WorkspaceModel.findOne({ careersSlug: slug }).select('_id').lean();
      if (!legacy) return null;
      const resolved = await accountRepository.ensureForWorkspace(String(legacy._id));
      if (!resolved) return null;
      account = await ensure(resolved);
    } else {
      account = await ensure(account);
    }
    const current = account.company?.careersSlug ?? null;
    const known = current === slug || (account.company?.careersSlugAliases ?? []).includes(slug);
    return known ? { account, canonical: current === slug } : null;
  },
};
