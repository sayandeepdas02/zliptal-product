import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app';
import { connectDatabase, disconnectDatabase, mongoose } from '../../server/db/connect';
import '../../server/models';
import { WorkspaceModel } from '../../server/models/workspace.model';
import { AccountModel } from '../../server/models/account.model';
import { WorkspaceMemberModel } from '../../server/models/workspace-member.model';
import { UserModel } from '../../server/models/user.model';
import { CareersPageModel } from '../../server/models/careers-page.model';
import { accountRepository } from '../../server/repositories/account.repository';
import { careersService } from '../../server/services/careers.service';

/**
 * Billing and the company's public identity belong to the Account. A workspace is an internal folder:
 * its name and logo never reach candidates, a legacy workspace on its own empty account is folded into
 * its owner's paid one, and only the account admin (owner) can change the company's name, logo and careers URL.
 */

const app = createTestApp();
let seq = 0;

async function tokenFor(email: string) {
  const res = await request(app).post('/api/v1/auth/test-token').send({ email, name: email.split('@')[0] });
  return res.body.data.token as string;
}
const as = (token: string, workspaceId: string) => (r: request.Test) =>
  r.set('Authorization', `Bearer ${token}`).set('X-Workspace-Id', workspaceId);

async function onboard(token: string, company: string): Promise<string> {
  const res = await request(app).post('/api/v1/workspaces/onboarding').set('Authorization', `Bearer ${token}`).send({ name: 'Owner', company });
  expect(res.status).toBe(201);
  return res.body.data.id as string;
}
async function userId(email: string) {
  return String((await UserModel.findOne({ email }).select('_id').lean())!._id);
}
async function activate(workspaceId: string) {
  const ws = await WorkspaceModel.findById(workspaceId).select('accountId').lean();
  await AccountModel.updateOne({ _id: ws!.accountId }, { $set: { plan: 'MAX', 'billing.subscriptionStatus': 'active' } });
  await WorkspaceModel.updateMany({ accountId: ws!.accountId }, { $set: { plan: 'MAX' } });
}

beforeAll(async () => {
  await connectDatabase('mongodb://127.0.0.1:27017/zliptal_test_company_profile');
  await mongoose.connection.dropDatabase();
});

/** Production databases that never built the unique-owner index (see db:indexes) can hold the legacy duplicates these tests recreate. */
async function allowLegacyDuplicates() {
  await AccountModel.init();
  await AccountModel.collection.dropIndex('ownerUserId_live_unique').catch(() => null);
}
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

describe('legacy duplicate accounts heal themselves', () => {
  it('folds a workspace on its own empty account into the owner’s paid account', async () => {
    const email = `legacy-${++seq}@test.com`;
    const token = await tokenFor(email);
    const paidWs = await onboard(token, 'Maxeo');
    await activate(paidWs);
    const owner = await userId(email);

    await allowLegacyDuplicates();
    // What older versions left behind: a second workspace on its own never-used FREE account.
    const dup = await AccountModel.create({ name: 'Notemind', ownerUserId: owner } as any);
    const ws = await WorkspaceModel.create({ name: 'Notemind', slug: `notemind-${seq}`, createdBy: owner, accountId: dup._id, plan: 'FREE' } as any);
    await WorkspaceMemberModel.create({ workspaceId: ws._id, userId: owner, role: 'owner' } as any);

    const account = await accountRepository.ensureForWorkspace(String(ws._id));
    const paidAccountId = String((await WorkspaceModel.findById(paidWs).select('accountId').lean())!.accountId);
    expect(String(account!._id)).toBe(paidAccountId);
    expect(account!.plan).toBe('MAX');

    const moved = await WorkspaceModel.findById(ws._id).lean();
    expect(String(moved!.accountId)).toBe(paidAccountId);
    expect(moved!.plan).toBe('MAX');
    expect(String((await AccountModel.findById(dup._id).lean())!.mergedIntoAccountId)).toBe(paidAccountId);

    // The switcher list shows the right plan, and a guarded route no longer paywalls the workspace.
    const list = await request(app).get('/api/v1/workspaces').set('Authorization', `Bearer ${token}`);
    expect(list.body.data.map((w: { plan: string }) => w.plan)).toEqual(['MAX', 'MAX']);
    const careers = await as(token, String(ws._id))(request(app).get('/api/v1/careers') as any);
    expect(careers.status).toBe(200);
  });

  it('never merges an account that has a subscription of its own', async () => {
    const email = `keep-${++seq}@test.com`;
    const token = await tokenFor(email);
    const first = await onboard(token, 'KeepCo');
    const owner = await userId(email);
    await allowLegacyDuplicates();
    const paying = await AccountModel.create({
      name: 'Other',
      ownerUserId: owner,
      plan: 'PRO',
      billing: { subscriptionId: 'sub_x', customerId: 'cus_x', subscriptionStatus: 'active' },
    } as any);
    const ws = await WorkspaceModel.create({ name: 'Other', slug: `other-${seq}`, createdBy: owner, accountId: paying._id, plan: 'PRO' } as any);
    const account = await accountRepository.ensureForWorkspace(String(ws._id));
    expect(String(account!._id)).toBe(String(paying._id));
    expect(first).toBeTruthy();
  });
});

describe('company profile belongs to the account', () => {
  it('renaming a workspace does not change what candidates see', async () => {
    const token = await tokenFor(`rename-${++seq}@test.com`);
    const ws = await onboard(token, 'Maxeo');
    await activate(ws);

    const company = await as(token, ws)(request(app).get('/api/v1/company') as any);
    expect(company.body.data).toMatchObject({ name: 'Maxeo', canEdit: true });

    await as(token, ws)(request(app).patch(`/api/v1/workspaces/${ws}`).send({ name: 'Monitor' }) as any);
    const after = await as(token, ws)(request(app).get('/api/v1/company') as any);
    expect(after.body.data.name).toBe('Maxeo');

    await as(token, ws)(request(app).post('/api/v1/careers/slug').send({ slug: `maxeo-${seq}` }) as any);
    await as(token, ws)(request(app).put('/api/v1/careers').send({ published: true }) as any);
    const pub = await careersService.getPublicCareers(`maxeo-${seq}`);
    expect(pub.company.name).toBe('Maxeo');
    expect(pub.headline).toBe('Maxeo');
  });

  it('only the account admin can change it; members can read it', async () => {
    const ownerEmail = `admin-${++seq}@test.com`;
    const ownerToken = await tokenFor(ownerEmail);
    const ws = await onboard(ownerToken, 'Acme');
    await activate(ws);

    const memberEmail = `member-${seq}@test.com`;
    const memberToken = await tokenFor(memberEmail);
    await request(app).get('/api/v1/workspaces').set('Authorization', `Bearer ${memberToken}`); // creates the user row
    await WorkspaceMemberModel.create({ workspaceId: ws, userId: await userId(memberEmail), role: 'admin' } as any);

    const read = await as(memberToken, ws)(request(app).get('/api/v1/company') as any);
    expect(read.status).toBe(200);
    expect(read.body.data.canEdit).toBe(false);

    for (const attempt of [
      as(memberToken, ws)(request(app).patch('/api/v1/company').send({ name: 'Hacked' }) as any),
      as(memberToken, ws)(request(app).post('/api/v1/careers/slug').send({ slug: `hacked-${seq}` }) as any),
    ]) {
      expect((await attempt).status).toBe(403);
    }

    const ok = await as(ownerToken, ws)(request(app).patch('/api/v1/company').send({ name: 'Acme Inc' }) as any);
    expect(ok.status).toBe(200);
    expect(ok.body.data.name).toBe('Acme Inc');
  });

  it('keeps the old careers URL working as a redirect, and slugs are unique across accounts', async () => {
    const token = await tokenFor(`slug-${++seq}@test.com`);
    const ws = await onboard(token, 'SlugCo');
    await activate(ws);
    const first = `slugco-${seq}`;
    const second = `slugco-new-${seq}`;
    await as(token, ws)(request(app).post('/api/v1/careers/slug').send({ slug: first }) as any);
    await as(token, ws)(request(app).put('/api/v1/careers').send({ published: true }) as any);
    await as(token, ws)(request(app).post('/api/v1/careers/slug').send({ slug: second }) as any);

    const viaOld = await careersService.getPublicCareers(first);
    expect(viaOld.redirectToSlug).toBe(second);
    const viaNew = await careersService.getPublicCareers(second);
    expect(viaNew.redirectToSlug).toBeUndefined();

    const otherToken = await tokenFor(`slug-other-${seq}@test.com`);
    const otherWs = await onboard(otherToken, 'Other');
    await activate(otherWs);
    const clash = await as(otherToken, otherWs)(request(app).post('/api/v1/careers/slug').send({ slug: first }) as any);
    expect(clash.status).toBe(409);
  });

  it('adopts a legacy account’s current identity, then freezes it', async () => {
    const email = `old-${++seq}@test.com`;
    const owner = await tokenFor(email);
    const ws = await onboard(owner, 'Maxeo Legacy');
    await activate(ws);
    // Legacy shape: the careers slug lives on the workspace and the account has no company profile.
    await WorkspaceModel.updateOne({ _id: ws }, { $set: { careersSlug: `legacy-${seq}`, logoUrl: 'https://cdn.test/logo.png' } });
    await AccountModel.updateOne({ _id: (await WorkspaceModel.findById(ws).lean())!.accountId }, { $unset: { company: 1 } });
    await CareersPageModel.create({ workspaceId: ws, published: true, headline: 'Maxeo Legacy' } as any);

    const pub = await careersService.getPublicCareers(`legacy-${seq}`);
    expect(pub.company).toMatchObject({ name: 'Maxeo Legacy', logoUrl: 'https://cdn.test/logo.png', careersSlug: `legacy-${seq}` });

    // Later workspace edits no longer reach the public page.
    await WorkspaceModel.updateOne({ _id: ws }, { $set: { name: 'Renamed', logoUrl: 'https://cdn.test/other.png' } });
    const again = await careersService.getPublicCareers(`legacy-${seq}`);
    expect(again.company).toMatchObject({ name: 'Maxeo Legacy', logoUrl: 'https://cdn.test/logo.png' });
  });
});
