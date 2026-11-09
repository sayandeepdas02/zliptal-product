import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app';
import { connectDatabase, disconnectDatabase, mongoose } from '../../server/db/connect';
import { WorkspaceModel } from '../../server/models/workspace.model';
import { AccountModel } from '../../server/models/account.model';
import { AccountMemberModel } from '../../server/models/account-member.model';
import { UserModel } from '../../server/models/user.model';
import { outreachUsageRepository } from '../../server/repositories/sourcing.repository';
import { clerkSyncService } from '../../server/services/clerk-sync.service';
import { mockOutbox } from '../../server/integrations';
import { processOnce } from '../../server/queue/drain';
import { activateSubscription } from './helpers/activate-subscription';

/**
 * Guard rails around one-account-many-workspaces: one live account per owner,
 * a daily outreach cap shared by the account, account membership that tracks
 * every workspace, and billing actions reserved for the account owner.
 */

const app = createTestApp();
let seq = 0;

async function tokenFor(email: string, name?: string) {
  const res = await request(app).post('/api/v1/auth/test-token').send({ email, name });
  return res.body.data.token as string;
}

const userId = async (email: string) => String((await UserModel.findOne({ email }).select('_id').lean())!._id);
const accountIdOf = async (workspaceId: string) =>
  String((await WorkspaceModel.findById(workspaceId).select('accountId').lean())!.accountId);

function as(token: string, workspaceId: string) {
  return (r: request.Test) => r.set('Authorization', `Bearer ${token}`).set('X-Workspace-Id', workspaceId);
}

async function onboard(token: string, company: string): Promise<string> {
  const res = await request(app)
    .post('/api/v1/workspaces/onboarding')
    .set('Authorization', `Bearer ${token}`)
    .send({ name: 'Owner', company });
  return res.body.data.id as string;
}

async function createWorkspace(token: string, name: string): Promise<string> {
  const res = await request(app).post('/api/v1/workspaces').set('Authorization', `Bearer ${token}`).send({ name });
  return res.body.data.id as string;
}

/** Invite `email` to the workspace as `role` and accept it; returns the invitee's token. */
async function inviteAndAccept(ownerToken: string, workspaceId: string, email: string, role: string): Promise<string> {
  await as(ownerToken, workspaceId)(
    request(app).post(`/api/v1/workspaces/${workspaceId}/invites`).send({ email, role }) as any,
  );
  while (await processOnce()) {
    /* drain so the invite email lands in the mock outbox */
  }
  const sent = [...mockOutbox].reverse().find((e) => e.to === email);
  const inviteToken = sent!.text!.match(/\/accept-invite\/(\S+)/)![1];
  const token = await tokenFor(email, 'Teammate');
  const accept = await request(app).post(`/api/v1/invites/${inviteToken}/accept`).set('Authorization', `Bearer ${token}`).send();
  expect(accept.status).toBe(200);
  return token;
}

async function memberIdOf(ownerToken: string, workspaceId: string, email: string): Promise<string> {
  const res = await as(ownerToken, workspaceId)(request(app).get(`/api/v1/workspaces/${workspaceId}/members`) as any);
  return (res.body.data as Array<{ id: string; user: { email: string } }>).find((m) => m.user.email === email)!.id;
}

beforeAll(async () => {
  await connectDatabase('mongodb://127.0.0.1:27017/zliptal_test_account_hardening');
  await mongoose.connection.dropDatabase();
  await AccountModel.syncIndexes();
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

describe('one live account per owner', () => {
  it('rejects a second live account for the same owner but allows merged-away ones', async () => {
    const ownerUserId = new mongoose.Types.ObjectId();
    await AccountModel.create({ name: 'first', ownerUserId } as any);
    await expect(AccountModel.create({ name: 'dupe', ownerUserId } as any)).rejects.toMatchObject({ code: 11000 });
    const survivor = await AccountModel.findOne({ ownerUserId });
    await AccountModel.create({ name: 'tombstone', ownerUserId, mergedIntoAccountId: survivor!._id } as any);
    expect(await AccountModel.countDocuments({ ownerUserId })).toBe(2);
  });
});

describe('daily outreach cap', () => {
  it('is shared by all workspaces of an account', async () => {
    const token = await tokenFor(`cap-${++seq}@test.com`, 'Cap Owner');
    const wsA = await onboard(token, 'Capshare');
    const wsB = await createWorkspace(token, 'Second team');
    const accountId = await accountIdOf(wsA);
    expect(await accountIdOf(wsB)).toBe(accountId);

    const cap = 10;
    const fromA = await outreachUsageRepository.reserveUpTo(accountId, wsA, 7, cap);
    const fromB = await outreachUsageRepository.reserveUpTo(accountId, wsB, 7, cap);
    expect(fromA).toBe(7);
    expect(fromB).toBe(3); // only what's left of the account's cap, not a fresh 10

    // Another account's counter is independent.
    const other = await tokenFor(`cap-${++seq}@test.com`, 'Other Owner');
    const wsOther = await onboard(other, 'Othercap');
    expect(await outreachUsageRepository.reserveUpTo(await accountIdOf(wsOther), wsOther, 7, cap)).toBe(7);
  });
});

describe('billing is the account owner’s', () => {
  it('lets only the account owner check out, buy Lifetime, top up or open the portal — not a workspace owner or admin', async () => {
    const ownerEmail = `billing-${++seq}@test.com`;
    const ownerToken = await tokenFor(ownerEmail, 'Account Owner');
    const ws = await onboard(ownerToken, 'Ownerco');
    await activateSubscription(ws, 'PRO');
    const adminEmail = `admin-${++seq}@test.com`;
    const adminToken = await inviteAndAccept(ownerToken, ws, adminEmail, 'admin');

    const tryAll = async (token: string) => {
      const r = as(token, ws);
      return Promise.all([
        r(request(app).post(`/api/v1/workspaces/${ws}/billing/checkout`).send({ plan: 'MAX' }) as any),
        r(request(app).post(`/api/v1/workspaces/${ws}/billing/credits/checkout`).send({ packId: 'pack_250' }) as any),
        r(request(app).post(`/api/v1/workspaces/${ws}/billing/portal`) as any),
        r(request(app).post(`/api/v1/workspaces/${ws}/billing/lifetime/checkout`) as any),
      ]);
    };

    for (const res of await tryAll(adminToken)) expect(res.status).toBe(403);

    // Promoting the admin to workspace owner doesn't make them the account owner.
    const memberId = await memberIdOf(ownerToken, ws, adminEmail);
    await as(ownerToken, ws)(request(app).patch(`/api/v1/workspaces/${ws}/members/${memberId}`).send({ role: 'owner' }) as any);
    for (const res of await tryAll(adminToken)) expect(res.status).toBe(403);

    const [checkout, topUp, , lifetime] = await tryAll(ownerToken);
    expect(checkout.status).toBe(200);
    expect(topUp.status).toBe(200);
    expect(lifetime.status).toBe(200);

    // The session tells the UI who can pay.
    const ownerSession = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${ownerToken}`);
    const adminSession = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${adminToken}`);
    expect(ownerSession.body.data.workspaces.find((w: any) => w.id === ws).isAccountOwner).toBe(true);
    expect(adminSession.body.data.workspaces.find((w: any) => w.id === ws).isAccountOwner).toBe(false);
  });
});

describe('account membership tracks every workspace', () => {
  it('is added on invite and only removed when the person leaves the last workspace', async () => {
    const ownerEmail = `members-${++seq}@test.com`;
    const ownerToken = await tokenFor(ownerEmail, 'Members Owner');
    const wsA = await onboard(ownerToken, 'Memberco');
    const wsB = await createWorkspace(ownerToken, 'Second team');
    await activateSubscription(wsA, 'PRO');
    const accountId = await accountIdOf(wsA);

    const mateEmail = `mate-${++seq}@test.com`;
    await inviteAndAccept(ownerToken, wsA, mateEmail, 'recruiter');
    await inviteAndAccept(ownerToken, wsB, mateEmail, 'viewer');
    const mateId = await userId(mateEmail);
    const member = await AccountMemberModel.findOne({ accountId, userId: mateId }).lean();
    expect(member?.role).toBe('recruiter'); // first invite's role; a later one doesn't overwrite it

    await as(ownerToken, wsA)(
      request(app).delete(`/api/v1/workspaces/${wsA}/members/${await memberIdOf(ownerToken, wsA, mateEmail)}`) as any,
    );
    expect(await AccountMemberModel.exists({ accountId, userId: mateId })).toBeTruthy(); // still in workspace B

    await as(ownerToken, wsB)(
      request(app).delete(`/api/v1/workspaces/${wsB}/members/${await memberIdOf(ownerToken, wsB, mateEmail)}`) as any,
    );
    expect(await AccountMemberModel.exists({ accountId, userId: mateId })).toBeNull();
    expect(await AccountMemberModel.exists({ accountId, userId: await userId(ownerEmail) })).toBeTruthy();
  });

  it('Clerk membership removal from one workspace keeps the account membership while another remains', async () => {
    const ownerToken = await tokenFor(`clerk-${++seq}@test.com`, 'Clerk Owner');
    const wsA = await onboard(ownerToken, 'Clerkco');
    const wsB = await createWorkspace(ownerToken, 'Clerk second');
    await activateSubscription(wsA, 'PRO');
    const accountId = await accountIdOf(wsA);
    await WorkspaceModel.updateOne({ _id: wsA }, { $set: { clerkOrgId: `org_a_${seq}` } });
    await WorkspaceModel.updateOne({ _id: wsB }, { $set: { clerkOrgId: `org_b_${seq}` } });

    const mateEmail = `clerkmate-${++seq}@test.com`;
    await inviteAndAccept(ownerToken, wsA, mateEmail, 'recruiter');
    await inviteAndAccept(ownerToken, wsB, mateEmail, 'recruiter');
    const clerkUserId = `user_clerk_${seq}`;
    await UserModel.updateOne({ email: mateEmail }, { $set: { clerkId: clerkUserId } });
    const mateId = await userId(mateEmail);

    const deleted = (orgId: string) =>
      clerkSyncService.syncMembershipDeleted({
        id: `orgmem_${orgId}`,
        organization: { id: orgId },
        public_user_data: { user_id: clerkUserId },
      } as any);

    await deleted(`org_a_${seq - 1}`);
    expect(await AccountMemberModel.exists({ accountId, userId: mateId })).toBeTruthy();
    await deleted(`org_b_${seq - 1}`);
    expect(await AccountMemberModel.exists({ accountId, userId: mateId })).toBeNull();
  });
});
