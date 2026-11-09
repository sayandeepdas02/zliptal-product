import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app';
import { connectDatabase, disconnectDatabase, mongoose } from '../../server/db/connect';
import { WorkspaceModel } from '../../server/models/workspace.model';
import { AccountModel } from '../../server/models/account.model';
import { UserModel } from '../../server/models/user.model';
import { billingService } from '../../server/services/billing.service';
import { mockCompleteCheckout } from '../../server/integrations/dodo';
import { mockOutbox } from '../../server/integrations';
import { processOnce } from '../../server/queue/drain';
import { creditsFor, PLAN_CREDIT_ALLOWANCE } from '../../lib/shared';

/**
 * Billing belongs to the Account, not the Workspace. One person signs up once and
 * gets one account; every workspace they create (e.g. "Engineering hiring",
 * "GTM hiring") joins that account and shares its plan, subscription and credits.
 */

const app = createTestApp();

async function tokenFor(email: string, name?: string) {
  const res = await request(app).post('/api/v1/auth/test-token').send({ email, name });
  return res.body.data.token as string;
}

async function userIdFor(email: string): Promise<string> {
  const user = await UserModel.findOne({ email }).select('_id').lean();
  return String(user!._id);
}

async function accountIdOf(workspaceId: string): Promise<string> {
  const ws = await WorkspaceModel.findById(workspaceId).select('accountId').lean();
  return String(ws!.accountId);
}

function as(token: string, workspaceId: string) {
  return (r: request.Test) => r.set('Authorization', `Bearer ${token}`).set('X-Workspace-Id', workspaceId);
}

async function onboard(token: string, company: string): Promise<string> {
  const res = await request(app)
    .post('/api/v1/workspaces/onboarding')
    .set('Authorization', `Bearer ${token}`)
    .send({ name: 'Owner', company });
  expect(res.status).toBe(201);
  return res.body.data.id as string;
}

async function createWorkspace(token: string, name: string) {
  return request(app).post('/api/v1/workspaces').set('Authorization', `Bearer ${token}`).send({ name });
}

/** Drive the real (mock-Dodo) checkout from a workspace and apply its webhook. */
async function subscribeVia(token: string, workspaceId: string, plan: 'PRO' | 'MAX') {
  const checkout = await as(token, workspaceId)(
    request(app).post(`/api/v1/workspaces/${workspaceId}/billing/checkout`).send({ plan }) as any,
  );
  expect(checkout.status).toBe(200);
  const sessionId = new URL(checkout.body.data.url).searchParams.get('mockCheckoutSession')!;
  const event = mockCompleteCheckout(sessionId);
  await billingService.applyWebhookEvent(event);
  return event;
}

beforeAll(async () => {
  await connectDatabase('mongodb://127.0.0.1:27017/zliptal_test_workspace_account');
  await mongoose.connection.dropDatabase();
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

describe('one account, many workspaces', () => {
  it('attaches every workspace a user creates to their one account', async () => {
    const email = 'multi@test.com';
    const token = await tokenFor(email, 'Multi Owner');
    const first = await onboard(token, 'Multico');

    const second = await createWorkspace(token, 'GTM hiring');
    expect(second.status).toBe(201);
    const third = await createWorkspace(token, 'Engineering hiring');
    expect(third.status).toBe(201);

    const accountId = await accountIdOf(first);
    expect(await accountIdOf(second.body.data.id)).toBe(accountId);
    expect(await accountIdOf(third.body.data.id)).toBe(accountId);
    expect(await AccountModel.countDocuments({ ownerUserId: await userIdFor(email) })).toBe(1);
  });

  it('shares one subscription and one credit pool across workspaces', async () => {
    const token = await tokenFor('shared@test.com', 'Shared Owner');
    const wsA = await onboard(token, 'Sharedco');
    const event = await subscribeVia(token, wsA, 'PRO');

    // A workspace created after subscribing is on the paid plan straight away —
    // no second checkout, no paywall.
    const created = await createWorkspace(token, 'GTM hiring');
    expect(created.status).toBe(201);
    expect(created.body.data.plan).toBe('PRO');
    const wsB = created.body.data.id as string;
    expect(await accountIdOf(wsB)).toBe(event.accountId);

    const job = await as(token, wsB)(request(app).post('/api/v1/jobs').send({ title: 'GTM Lead' }) as any);
    expect(job.status).toBe(201);

    // Status in B is the account's: same plan, same billing customer, and the
    // monthly allowance was granted once (not once per workspace).
    const statusB = await as(token, wsB)(request(app).get(`/api/v1/workspaces/${wsB}/billing`) as any);
    expect(statusB.body.data.plan).toBe('PRO');
    expect(statusB.body.data.hasBillingAccount).toBe(true);
    expect(statusB.body.data.credits.allowanceRemaining).toBe(PLAN_CREDIT_ALLOWANCE.PRO);

    // Spending in A lowers the balance B sees.
    const gen = await as(token, wsA)(
      request(app).post('/api/v1/jobs/generate-description').send({ title: 'Staff Engineer' }) as any,
    );
    expect(gen.status).toBe(200);
    const creditsB = await as(token, wsB)(request(app).get(`/api/v1/workspaces/${wsB}/credits`) as any);
    expect(creditsB.status).toBe(200);
    expect(creditsB.body.data.total).toBe(PLAN_CREDIT_ALLOWANCE.PRO - creditsFor('JD_GENERATION', 1));
  });

  it('shows the Lifetime badge on a workspace created under a Lifetime account', async () => {
    const token = await tokenFor('lifetime-ws@test.com', 'Lifetime Owner');
    const wsA = await onboard(token, 'Lifetimeco');
    await AccountModel.updateOne(
      { _id: await accountIdOf(wsA) },
      { $set: { plan: 'MAX', 'billing.subscriptionStatus': 'active', 'billing.lifetime': { purchasedAt: new Date(), paymentId: 'pay_ws' } } },
    );
    const created = await createWorkspace(token, 'Second team');
    expect(created.body.data.plan).toBe('MAX');
    expect(created.body.data.lifetime).toBe(true);
  });

  it('applies a plan change made from any workspace to all of them', async () => {
    const token = await tokenFor('upgrade@test.com', 'Upgrade Owner');
    const wsA = await onboard(token, 'Upgradeco');
    const wsB = (await createWorkspace(token, 'Second team')).body.data.id as string;
    await subscribeVia(token, wsA, 'PRO');

    // Upgrading from the second workspace bills the same account.
    const upgrade = await subscribeVia(token, wsB, 'MAX');
    expect(upgrade.accountId).toBe(await accountIdOf(wsA));

    const [a, b] = await Promise.all([WorkspaceModel.findById(wsA).lean(), WorkspaceModel.findById(wsB).lean()]);
    expect(a!.plan).toBe('MAX');
    expect(b!.plan).toBe('MAX');
    const account = await AccountModel.findById(upgrade.accountId).lean();
    expect(account!.plan).toBe('MAX');
  });

  it("gives an invitee their own account, never the inviter's", async () => {
    const ownerToken = await tokenFor('inviter@test.com', 'Inviter');
    const ownerWs = await onboard(ownerToken, 'Inviterco');
    await subscribeVia(ownerToken, ownerWs, 'PRO');

    const inviteeEmail = 'invitee@test.com';
    await as(ownerToken, ownerWs)(
      request(app).post(`/api/v1/workspaces/${ownerWs}/invites`).send({ email: inviteeEmail, role: 'admin' }) as any,
    );
    while (await processOnce()) {
      /* drain so the invite email lands in the mock outbox */
    }
    const sent = [...mockOutbox].reverse().find((e) => e.to === inviteeEmail);
    const inviteToken = sent!.text!.match(/\/accept-invite\/(\S+)/)![1];
    const inviteeToken = await tokenFor(inviteeEmail, 'Invitee');
    const accept = await request(app)
      .post(`/api/v1/invites/${inviteToken}/accept`)
      .set('Authorization', `Bearer ${inviteeToken}`)
      .send();
    expect(accept.status).toBe(200);

    const own = await createWorkspace(inviteeToken, 'My own team');
    expect(own.status).toBe(201);
    expect(own.body.data.plan).toBe('FREE');
    const inviteeAccount = await accountIdOf(own.body.data.id);
    expect(inviteeAccount).not.toBe(await accountIdOf(ownerWs));
    const inviteeAccountDoc = await AccountModel.findById(inviteeAccount).lean();
    expect(String(inviteeAccountDoc!.ownerUserId)).toBe(await userIdFor(inviteeEmail));
  });

  it('creates only one account when a new user submits twice at once', async () => {
    const email = 'doubleclick@test.com';
    const token = await tokenFor(email, 'Double Click');
    const [r1, r2] = await Promise.all([createWorkspace(token, 'One'), createWorkspace(token, 'Two')]);
    expect(r1.status).toBe(201);
    expect(r2.status).toBe(201);

    expect(await AccountModel.countDocuments({ ownerUserId: await userIdFor(email) })).toBe(1);
    expect(await accountIdOf(r1.body.data.id)).toBe(await accountIdOf(r2.body.data.id));
  });

  it("self-heals an unlinked workspace onto its creator's existing account", async () => {
    const token = await tokenFor('heal@test.com', 'Heal Owner');
    const wsA = await onboard(token, 'Healco');
    const wsB = (await createWorkspace(token, 'Unlinked team')).body.data.id as string;
    const accountId = await accountIdOf(wsA);
    await WorkspaceModel.updateOne({ _id: wsB }, { $unset: { accountId: 1 } });

    const status = await as(token, wsB)(request(app).get(`/api/v1/workspaces/${wsB}/billing`) as any);
    expect(status.status).toBe(200);
    expect(await accountIdOf(wsB)).toBe(accountId);
    expect(await AccountModel.countDocuments({ ownerUserId: await userIdFor('heal@test.com') })).toBe(1);
  });
});
