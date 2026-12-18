import crypto from 'node:crypto';
import type { CareersPageDto, UpdateCareersInput, PublicCareersDto } from '../../lib/shared';
import { careersRepository } from '../repositories/careers.repository';
import { workspaceRepository } from '../repositories/workspace.repository';
import { jobRepository } from '../repositories/job.repository';
import { companyService } from './company.service';
import { AccountModel } from '../models/account.model';
import { toCareersPageDto, toPublicJob } from '../serializers/careers.serializer';
import { auditService } from './audit.service';
import { notFound } from '../utils/errors';
import { config } from '../config/env';
import { getStorageProvider } from '../integrations';
import { assertValidImage } from '../utils/file-validation';

export const careersService = {
  /**
   * A company has one careers page, whatever its workspaces: the builder in any workspace edits the
   * page held by the account's careers workspace, and the public URL comes from the account's
   * company profile. (Callers pass their own workspace id; it is mapped to the careers workspace.)
   */
  async getForWorkspace(workspaceId: string): Promise<CareersPageDto> {
    const { company } = await companyService.resolveWorkspace(workspaceId);
    const homeId = await companyService.careersWorkspaceId(workspaceId);
    let page = await careersRepository.findByWorkspace(homeId);
    if (!page) {
      page = await careersRepository.create({
        workspaceId: homeId,
        headline: company.name,
        tagline: '',
        about: { enabled: true, content: '' },
        jobs: { enabled: true, heading: 'Open roles' },
      });
    }
    return toCareersPageDto(page.toObject(), company.careersSlug);
  },

  async update(workspaceId: string, actorId: string, input: UpdateCareersInput): Promise<CareersPageDto> {
    await this.getForWorkspace(workspaceId); // ensure exists
    const homeId = await companyService.careersWorkspaceId(workspaceId);
    const patch: Record<string, any> = {};
    for (const k of ['headline', 'tagline', 'published', 'about', 'links', 'team', 'benefits', 'sectionOrder', 'accentColor', 'coverImageUrl'] as const) {
      if (input[k] !== undefined) patch[k] = input[k];
    }
    // Dotted paths so a partial `jobs` update never overwrites a sibling field with a stale value.
    if (input.jobs?.enabled !== undefined) patch['jobs.enabled'] = input.jobs.enabled;
    if (input.jobs?.heading !== undefined) patch['jobs.heading'] = input.jobs.heading;
    const page = await careersRepository.update(homeId, patch);
    const { company } = await companyService.resolveWorkspace(workspaceId);
    await auditService.log({
      workspaceId, userId: actorId, action: 'careers.updated', resourceType: 'careers_page', resourceId: String(page!._id),
      metadata: { published: page!.published },
    });
    return toCareersPageDto(page!.toObject(), company.careersSlug);
  },

  async checkSlug(workspaceId: string, userId: string, slug: string): Promise<{ available: boolean }> {
    return companyService.checkSlug(workspaceId, userId, slug);
  },

  async setSlug(workspaceId: string, actorId: string, slug: string): Promise<{ slug: string }> {
    return companyService.setSlug(workspaceId, actorId, slug);
  },

  /** The preview link is signed for the careers workspace, so it works from any workspace of the account. */
  async generatePreviewToken(workspaceId: string): Promise<{ token: string; expiresAt: number }> {
    const homeId = await companyService.careersWorkspaceId(workspaceId);
    const expiresAt = Math.floor(Date.now() / 1000) + 3600;
    const payload = `${homeId}:${expiresAt}`;
    const sig = crypto.createHmac('sha256', config.careersPreviewSecret).update(payload).digest('hex');
    return { token: Buffer.from(`${payload}:${sig}`).toString('base64url'), expiresAt };
  },

  validatePreviewToken(token: string, workspaceId: string): boolean {
    try {
      const decoded = Buffer.from(token, 'base64url').toString();
      const parts = decoded.split(':');
      if (parts.length !== 3) return false;
      const [tokenWsId, expiresAtStr, sig] = parts;
      if (tokenWsId !== workspaceId) return false;
      const expiresAt = parseInt(expiresAtStr, 10);
      if (Date.now() / 1000 > expiresAt) return false;
      const expected = crypto.createHmac('sha256', config.careersPreviewSecret)
        .update(`${tokenWsId}:${expiresAtStr}`)
        .digest('hex');
      return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
    } catch {
      return false;
    }
  },

  async uploadAvatar(
    workspaceId: string,
    file: { buffer: Buffer; originalname: string; mimetype: string },
  ): Promise<{ url: string }> {
    const ext = assertValidImage(file.buffer);
    const key = `careers-avatars/${workspaceId}/${crypto.randomBytes(8).toString('hex')}.${ext}`;
    const storage = getStorageProvider();
    const fileRef = await storage.upload({ key, body: file.buffer, contentType: file.mimetype, fileName: file.originalname });
    return { url: storage.getPublicUrl(fileRef.storageKey) };
  },

  async uploadCoverImage(
    workspaceId: string,
    file: { buffer: Buffer; originalname: string; mimetype: string },
  ): Promise<CareersPageDto> {
    const ext = assertValidImage(file.buffer);
    const key = `careers-covers/${workspaceId}/${crypto.randomBytes(8).toString('hex')}.${ext}`;
    const storage = getStorageProvider();
    const fileRef = await storage.upload({ key, body: file.buffer, contentType: file.mimetype, fileName: file.originalname });
    const coverImageUrl = storage.getPublicUrl(fileRef.storageKey);
    await this.getForWorkspace(workspaceId); // ensure the page exists
    const page = await careersRepository.update(await companyService.careersWorkspaceId(workspaceId), { coverImageUrl });
    const { company } = await companyService.resolveWorkspace(workspaceId);
    return toCareersPageDto(page!.toObject(), company.careersSlug);
  },

  async getPublicCareers(careersSlug: string, previewToken?: string): Promise<PublicCareersDto> {
    const found = await companyService.findBySlug(careersSlug);
    if (!found) throw notFound('Careers page not found');
    const { account } = found;
    const company = { name: account.company?.name || account.name, logoUrl: account.company?.logoUrl ?? null, careersSlug: account.company?.careersSlug ?? careersSlug };
    const homeId = String(account.company?.careersWorkspaceId ?? '');
    const page = homeId ? await careersRepository.findByWorkspace(homeId) : null;
    if (!page) throw notFound('Careers page not found');
    if (!page.published) {
      if (!previewToken || !this.validatePreviewToken(previewToken, homeId)) {
        throw notFound('Careers page not found');
      }
    }

    // One careers page lists the open roles of every workspace in the account.
    const workspaces = await workspaceRepository.findByAccountId(String(account._id));
    const slugById = new Map(workspaces.map((w) => [String(w._id), w.slug]));
    const jobs = await careersRepository.publishedJobs([...slugById.keys()]);
    const dto = toCareersPageDto(page.toObject(), company.careersSlug);

    return {
      company,
      headline: dto.headline || company.name,
      tagline: dto.tagline,
      about: dto.about.enabled ? dto.about : { enabled: false, content: '' },
      links: dto.links.enabled ? dto.links : { enabled: false, items: [] },
      team: dto.team.enabled ? dto.team : { enabled: false, members: [] },
      jobs: dto.jobs,
      benefits: dto.benefits.enabled ? dto.benefits : { enabled: false, items: [] },
      sectionOrder: dto.sectionOrder,
      accentColor: dto.accentColor,
      coverImageUrl: dto.coverImageUrl,
      openings: dto.jobs.enabled ? jobs.map((j) => toPublicJob(j, slugById.get(String(j.workspaceId)) ?? '')) : [],
      // The URL asked for is an old one (the admin changed it): the page redirects to the current one.
      ...(found.canonical ? {} : { redirectToSlug: company.careersSlug }),
    };
  },

  /**
   * Flat list of every publicly-indexable careers/job URL, for the frontend's
   * sitemap.xml — the apply page is reachable independent of the careers page
   * being published, so published jobs are listed regardless of careers status.
   */
  async getSitemapEntries(): Promise<{
    careers: { slug: string; updatedAt: Date }[];
    jobs: { workspaceSlug: string; jobSlug: string; updatedAt: Date }[];
  }> {
    const [pages, jobs] = await Promise.all([careersRepository.publishedPages(), jobRepository.listAllPublished()]);

    const workspaceIds = [...new Set([...pages, ...jobs].map((doc) => String(doc.workspaceId)))];
    const workspaces = await workspaceRepository.findByIds(workspaceIds);
    const byId = new Map(workspaces.map((w) => [String(w._id), w]));

    // The careers URL is the account's (legacy accounts still carry it on a workspace).
    const accounts = await AccountModel.find({ _id: { $in: workspaces.map((w) => w.accountId).filter(Boolean) } }).select('company').lean();
    const accountById = new Map(accounts.map((a) => [String(a._id), a]));
    const seen = new Set<string>();
    const careers: { slug: string; updatedAt: Date }[] = [];
    for (const p of pages) {
      const w = byId.get(String(p.workspaceId));
      if (!w) continue;
      const company = w.accountId ? accountById.get(String(w.accountId))?.company : undefined;
      const slug = company?.initializedAt ? company.careersSlug : w.careersSlug;
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      careers.push({ slug, updatedAt: w.updatedAt as Date });
    }

    const jobUrls = jobs
      .map((j) => {
        const w = byId.get(String(j.workspaceId));
        if (!w) return null;
        return { workspaceSlug: w.slug, jobSlug: j.slug, updatedAt: (j.publishedAt ?? j.updatedAt) as Date };
      })
      .filter((entry): entry is { workspaceSlug: string; jobSlug: string; updatedAt: Date } => entry != null);

    return { careers, jobs: jobUrls };
  },
};
