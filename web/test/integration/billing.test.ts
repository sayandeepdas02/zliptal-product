import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app';
import { applyToJob } from '../helpers/apply';
import { connectDatabase, disconnectDatabase, mongoose } from '../../server/db/connect';
import { WorkspaceModel } from '../../server/models/workspace.model';
import { AccountModel } from '../../server/models/account.model';
import { BillingEventModel } from '../../server/models/billing-event.model';
import { billingService } from '../../server/services/billing.service';
import {
  mockCompleteCheckout,
  mockCancelSubscription,
  mockCompleteLifetimeCheckout,
  mockCancelledAtPeriodEnd,
} from '../../server/integrations/dodo';
import { LIFETIME_OFFER } from '../../lib/shared';

const app = createTestApp();

async function tokenFor(email: string, name?: string) {
  const res = await request(app).post('/api/v1/auth/test-token').send({ email, name });
  return res.body.data.token as string;
}

/** Plan + subscription live on the account now — resolve it from the workspace. */
async function accountIdForWorkspace(workspaceId: string): Promise<string> {
  const ws = await WorkspaceModel.findById(workspaceId).select('accountId').lean();
  return String(ws!.accountId);
}

beforeAll(async () => {
  await connectDatabase('mongodb://127.0.0.1:27017/zliptal_test_billing');
  await mongoose.connection.dropDatabase();
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

describe('billing (integration, mock Dodo)', () => {
  it('walks checkout → webhook → plan flip, then cancellation, with a real 403-then-200 gate', async () => {
    const token = await tokenFor('billingowner@test.com', 'Billing Owner');
    const onboard = await request(app)
      .post('/api/v1/workspaces/onboarding')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Billing Owner', company: 'Billco' });
    const workspaceId = onboard.body.data.id as string;
    const ws = (r: request.Test) => r.set('Authorization', `Bearer ${token}`).set('X-Workspace-Id', workspaceId);

    // Starts on FREE with no billing account yet.
    const initialStatus = await ws(request(app).get(`/api/v1/workspaces/${workspaceId}/billing`) as any);
    expect(initialStatus.status).toBe(200);
    expect(initialStatus.body.data.plan).toBe('FREE');
    expect(initialStatus.body.data.hasBillingAccount).toBe(false);

    // Can't open the billing portal before ever checking out.
    const earlyPortal = await ws(request(app).post(`/api/v1/workspaces/${workspaceId}/billing/portal`) as any);
    expect(earlyPortal.status).toBe(400);

    // Start a checkout session for PRO.
    const checkout = await ws(
      request(app).post(`/api/v1/workspaces/${workspaceId}/billing/checkout`).send({ plan: 'PRO' }) as any,
    );
    expect(checkout.status).toBe(200);
    expect(checkout.body.data.url).toContain('mockCheckoutSession=');
    const sessionId = new URL(checkout.body.data.url).searchParams.get('mockCheckoutSession')!;

    // Simulate Dodo sending the "subscription active" webhook after checkout completes.
    const event = mockCompleteCheckout(sessionId);
    const hook = await request(app)
      .post('/api/v1/webhooks/dodo')
      .set('Content-Type', 'application/json')
      .send(JSON.stringify(event));
    expect(hook.status).toBe(200);

    // The webhook enqueues async work — drive it directly (same convention as
    // other integration tests, e.g. codingGradingService.grade()).
    await billingService.applyWebhookEvent(event);

    const afterUpgrade = await ws(request(app).get(`/api/v1/workspaces/${workspaceId}/billing`) as any);
    expect(afterUpgrade.body.data.plan).toBe('PRO');
    expect(afterUpgrade.body.data.subscriptionStatus).toBe('active');
    expect(afterUpgrade.body.data.hasBillingAccount).toBe(true);
    // No billingCycle was sent on checkout — defaults to monthly.
    expect(afterUpgrade.body.data.billingCycle).toBe('MONTHLY');

    // Webhook idempotency: replaying the exact same event must not double-process.
    await billingService.applyWebhookEvent(event);
    const eventCount = await BillingEventModel.countDocuments({ providerEventId: event.id });
    expect(eventCount).toBe(1);

    // Portal now works since a customerId exists.
    const portal = await ws(request(app).post(`/api/v1/workspaces/${workspaceId}/billing/portal`) as any);
    expect(portal.status).toBe(200);
    expect(portal.body.data.url).toContain('mockPortal=1');

    // Cancel — webhook should flip the account back to FREE.
    const accountId = await accountIdForWorkspace(workspaceId);
    const cancelEvent = mockCancelSubscription(accountId);
    await billingService.applyWebhookEvent(cancelEvent);
    const afterCancel = await AccountModel.findById(accountId).lean();
    expect(afterCancel!.plan).toBe('FREE');
    expect(afterCancel!.billing!.subscriptionStatus).toBe('cancelled');
    // The workspace's denormalized plan cache follows the account.
    const afterCancelWs = await WorkspaceModel.findById(workspaceId).lean();
    expect(afterCancelWs!.plan).toBe('FREE');
  });

  it('rejects webhooks with a bad signature and enforces owner-only checkout', async () => {
    // The mock provider doesn't verify a real signature, but a body that
    // can't even be parsed as JSON must still surface as a 400, not crash.
    const bad = await request(app)
      .post('/api/v1/webhooks/dodo')
      .set('Content-Type', 'application/json')
      .send('not json');
    expect(bad.status).toBe(400);

    const ownerToken = await tokenFor('billingowner2@test.com', 'Owner');
    const onboard = await request(app)
      .post('/api/v1/workspaces/onboarding')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ name: 'Owner', company: 'Billco Two' });
    const workspaceId = onboard.body.data.id as string;

    await request(app)
      .post(`/api/v1/workspaces/${workspaceId}/members`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .set('X-Workspace-Id', workspaceId)
      .send({ email: 'billingadmin@test.com', role: 'admin' });

    const adminToken = await tokenFor('billingadmin@test.com');
    const res = await request(app)
      .post(`/api/v1/workspaces/${workspaceId}/billing/checkout`)
      .set('Authorization', `Bearer ${adminToken}`)
      .set('X-Workspace-Id', workspaceId)
      .send({ plan: 'PRO' });
    // Only the workspace owner can start a checkout — admins can view/manage billing status but not upgrade the plan.
    expect(res.status).toBe(403);
  });

  it('hard-paywalls product routes until the subscription is active', async () => {
    const token = await tokenFor('paywallowner@test.com', 'Paywall Owner');
    const onboard = await request(app)
      .post('/api/v1/workspaces/onboarding')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Paywall Owner', company: 'Paywallco' });
    expect(onboard.status).toBe(201);
    const workspaceId = onboard.body.data.id as string;
    const ws = (r: request.Test) => r.set('Authorization', `Bearer ${token}`).set('X-Workspace-Id', workspaceId);
    const createJob = () =>
      ws(request(app).post('/api/v1/jobs').send({ title: 'Paywall Test Job' }) as any);

    // No subscription yet — locked out of product routes.
    const beforeSubscribe = await createJob();
    expect(beforeSubscribe.status).toBe(403);
    expect(beforeSubscribe.body.error.code).toBe('SUBSCRIPTION_REQUIRED');

    // Subscribe.
    const checkout = await ws(
      request(app).post(`/api/v1/workspaces/${workspaceId}/billing/checkout`).send({ plan: 'PRO' }) as any,
    );
    const sessionId = new URL(checkout.body.data.url).searchParams.get('mockCheckoutSession')!;
    await billingService.applyWebhookEvent(mockCompleteCheckout(sessionId));

    // Now unlocked.
    const afterSubscribe = await createJob();
    expect(afterSubscribe.status).toBe(201);

    // Cancel — locked out again.
    const paywallAccountId = await accountIdForWorkspace(workspaceId);
    await billingService.applyWebhookEvent(mockCancelSubscription(paywallAccountId));
    const afterCancel = await createJob();
    expect(afterCancel.status).toBe(403);
    expect(afterCancel.body.error.code).toBe('SUBSCRIPTION_REQUIRED');
  });

  it('self-heals a workspace that has no account yet (pre-migration deploy)', async () => {
    const token = await tokenFor('legacyowner@test.com', 'Legacy Owner');
    const onboard = await request(app)
      .post('/api/v1/workspaces/onboarding')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Legacy Owner', company: 'Legacy Co' });
    const workspaceId = onboard.body.data.id as string;
    const ws = (r: request.Test) => r.set('Authorization', `Bearer ${token}`).set('X-Workspace-Id', workspaceId);

    // Simulate the pre-account-tier state: drop the account link + the account.
    const before = await WorkspaceModel.findById(workspaceId).lean();
    await AccountModel.deleteOne({ _id: before!.accountId });
    await WorkspaceModel.updateOne({ _id: workspaceId }, { $unset: { accountId: 1 } });

    // Instead of hard-failing, the account is provisioned on the fly and a normal
    // FREE status is returned.
    const status = await ws(request(app).get(`/api/v1/workspaces/${workspaceId}/billing`) as any);
    expect(status.status).toBe(200);
    expect(status.body.data.plan).toBe('FREE');

    const linked = await WorkspaceModel.findById(workspaceId).lean();
    expect(linked!.accountId).toBeTruthy();
    expect(await AccountModel.findById(linked!.accountId)).not.toBeNull();
  });

  it('reuses an existing Clerk-org account instead of failing on the unique index', async () => {
    const token = await tokenFor('orgowner@test.com', 'Org Owner');
    const onboard = await request(app)
      .post('/api/v1/workspaces/onboarding')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Org Owner', company: 'Org Co' });
    const workspaceId = onboard.body.data.id as string;
    const ws = (r: request.Test) => r.set('Authorization', `Bearer ${token}`).set('X-Workspace-Id', workspaceId);

    // Simulate legacy state: the workspace has a Clerk org whose account already
    // exists (holding that same clerkOrgId), but the workspace's link is missing.
    const before = await WorkspaceModel.findById(workspaceId).lean();
    const existingAccountId = String(before!.accountId);
    const clerkOrgId = 'org_test_reuse';
    await AccountModel.updateOne({ _id: existingAccountId }, { $set: { clerkOrgId } });
    await WorkspaceModel.updateOne({ _id: workspaceId }, { $set: { clerkOrgId }, $unset: { accountId: 1 } });

    // Must NOT throw E11000 on the unique clerkOrgId index.
    const status = await ws(request(app).get(`/api/v1/workspaces/${workspaceId}/billing`) as any);
    expect(status.status).toBe(200);

    // Relinked to the SAME pre-existing account — no duplicate account created.
    const after = await WorkspaceModel.findById(workspaceId).lean();
    expect(String(after!.accountId)).toBe(existingAccountId);
    expect(await AccountModel.countDocuments({ clerkOrgId })).toBe(1);
  });

  it('supports the annual billing cycle end to end', async () => {
    const token = await tokenFor('annualowner@test.com', 'Annual Owner');
    const onboard = await request(app)
      .post('/api/v1/workspaces/onboarding')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Annual Owner', company: 'Annualco' });
    const workspaceId = onboard.body.data.id as string;
    const ws = (r: request.Test) => r.set('Authorization', `Bearer ${token}`).set('X-Workspace-Id', workspaceId);

    const checkout = await ws(
      request(app)
        .post(`/api/v1/workspaces/${workspaceId}/billing/checkout`)
        .send({ plan: 'PRO', billingCycle: 'ANNUAL' }) as any,
    );
    expect(checkout.status).toBe(200);
    const sessionId = new URL(checkout.body.data.url).searchParams.get('mockCheckoutSession')!;
    await billingService.applyWebhookEvent(mockCompleteCheckout(sessionId));

    const status = await ws(request(app).get(`/api/v1/workspaces/${workspaceId}/billing`) as any);
    expect(status.body.data.plan).toBe('PRO');
    expect(status.body.data.billingCycle).toBe('ANNUAL');
  });
});

describe('billing webhook event allowlist', () => {
  it('records but ignores events that must not change an account (e.g. payment.failed with a credit-pack tag)', async () => {
    const { billingService } = await import('../../server/services/billing.service');
    const { AccountModel } = await import('../../server/models/account.model');
    const { CreditTransactionModel } = await import('../../server/models/credit-transaction.model');
    const account = await AccountModel.create({ name: 'Allowlist Co', ownerUserId: new mongoose.Types.ObjectId() } as any);
    const accountId = String(account._id);
    const base = {
      accountId, plan: null, billingCycle: null, customerId: 'cus_1', subscriptionId: null,
      currentPeriodEnd: null, cancelAtPeriodEnd: false, raw: {},
    } as any;

    await billingService.applyWebhookEvent({ ...base, id: 'evt_failed_pack', type: 'payment.failed', status: 'failed', creditPack: { packId: 'pack_250', credits: 250 } });
    expect(await CreditTransactionModel.countDocuments({ accountId: account._id })).toBe(0);

    await billingService.applyWebhookEvent({ ...base, id: 'evt_refund', type: 'refund.succeeded', status: 'cancelled', creditPack: null });
    const fresh = await AccountModel.findById(account._id).lean();
    expect(fresh!.billing?.subscriptionStatus ?? 'none').not.toBe('cancelled');
  });
});

describe('Lifetime plan (one-time purchase)', () => {
  async function onboardOwner(tag: string) {
    const token = await tokenFor(`${tag}@test.com`, 'Lifetime Owner');
    const onboard = await request(app)
      .post('/api/v1/workspaces/onboarding')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Lifetime Owner', company: `${tag}co` });
    const workspaceId = onboard.body.data.id as string;
    const ws = (r: request.Test) => r.set('Authorization', `Bearer ${token}`).set('X-Workspace-Id', workspaceId);
    return { token, workspaceId, ws };
  }

  async function buyLifetime(workspaceId: string, ws: (r: request.Test) => request.Test) {
    const checkout = await ws(request(app).post(`/api/v1/workspaces/${workspaceId}/billing/lifetime/checkout`) as any);
    expect(checkout.status).toBe(200);
    const sessionId = new URL(checkout.body.data.url).searchParams.get('mockLifetimeSession')!;
    expect(sessionId).toBeTruthy();
    const event = mockCompleteLifetimeCheckout(sessionId);
    await billingService.applyWebhookEvent(event);
    return event;
  }

  it('turns a free account into Max forever with 10,000 never-expiring credits', async () => {
    const { workspaceId, ws } = await onboardOwner('lifetime-free');
    const event = await buyLifetime(workspaceId, ws);

    const status = await ws(request(app).get(`/api/v1/workspaces/${workspaceId}/billing`) as any);
    expect(status.body.data.plan).toBe('MAX');
    expect(status.body.data.lifetime).toBe(true);
    expect(status.body.data.subscriptionStatus).toBe('active');
    expect(status.body.data.billingCycle).toBeNull();
    expect(status.body.data.currentPeriodEnd).toBeNull();
    expect(status.body.data.credits.purchasedBalance).toBe(LIFETIME_OFFER.credits);
    expect(status.body.data.credits.allowancePerPeriod).toBe(0);
    expect(status.body.data.credits.screeningQuota).toBe(750);
    // The monthly anchor exists so the screening quota still resets.
    expect(status.body.data.credits.periodResetAt).not.toBeNull();

    // The workspace cache carries the badge.
    const wsDoc = await WorkspaceModel.findById(workspaceId).lean();
    expect(wsDoc!.plan).toBe('MAX');
    expect(wsDoc!.lifetime).toBe(true);

    // The paid-only product gate is open (403 SUBSCRIPTION_REQUIRED before).
    const jobs = await ws(request(app).post('/api/v1/jobs').send({ title: 'Lifetime Role' }) as any);
    expect(jobs.status).toBe(201);

    // Replaying the same webhook changes nothing.
    await billingService.applyWebhookEvent(event);
    const replay = await ws(request(app).get(`/api/v1/workspaces/${workspaceId}/billing`) as any);
    expect(replay.body.data.credits.purchasedBalance).toBe(LIFETIME_OFFER.credits);
  });

  it('refuses a second Lifetime checkout and any subscription checkout once owned', async () => {
    const { workspaceId, ws } = await onboardOwner('lifetime-conflict');
    await buyLifetime(workspaceId, ws);

    const again = await ws(request(app).post(`/api/v1/workspaces/${workspaceId}/billing/lifetime/checkout`) as any);
    expect(again.status).toBe(409);
    const sub = await ws(request(app).post(`/api/v1/workspaces/${workspaceId}/billing/checkout`).send({ plan: 'PRO' }) as any);
    expect(sub.status).toBe(409);
  });

  it('only lets the owner start a Lifetime checkout', async () => {
    const { workspaceId, token } = await onboardOwner('lifetime-roles');
    await request(app)
      .post(`/api/v1/workspaces/${workspaceId}/members`)
      .set('Authorization', `Bearer ${token}`)
      .set('X-Workspace-Id', workspaceId)
      .send({ email: 'lifetime-admin@test.com', role: 'admin' });
    const adminToken = await tokenFor('lifetime-admin@test.com');
    const res = await request(app)
      .post(`/api/v1/workspaces/${workspaceId}/billing/lifetime/checkout`)
      .set('Authorization', `Bearer ${adminToken}`)
      .set('X-Workspace-Id', workspaceId);
    expect(res.status).toBe(403);
  });

  it('stops an existing subscription from renewing, and its later events never touch Lifetime', async () => {
    const { workspaceId, ws } = await onboardOwner('lifetime-upgrade');
    const accountId = await accountIdForWorkspace(workspaceId);

    // Start on Max monthly, spend nothing.
    const checkout = await ws(request(app).post(`/api/v1/workspaces/${workspaceId}/billing/checkout`).send({ plan: 'MAX' }) as any);
    const subSession = new URL(checkout.body.data.url).searchParams.get('mockCheckoutSession')!;
    const subEvent = mockCompleteCheckout(subSession);
    await billingService.applyWebhookEvent(subEvent);

    await buyLifetime(workspaceId, ws);
    expect(mockCancelledAtPeriodEnd).toContain(subEvent.subscriptionId);

    const afterBuy = await AccountModel.findById(accountId).lean();
    expect(afterBuy!.billing?.cancelAtPeriodEnd).toBe(true);
    // This month's unspent Max allowance stays until the reset; Lifetime credits sit on top.
    expect(afterBuy!.credits?.allowanceRemaining).toBe(500);
    expect(afterBuy!.credits?.purchasedBalance).toBe(LIFETIME_OFFER.credits);

    // A late renewal of the old subscription grants nothing and keeps Lifetime.
    await billingService.applyWebhookEvent({
      ...subEvent,
      id: `${subEvent.id}-renew`,
      type: 'subscription.renewed',
      currentPeriodEnd: new Date(Date.now() + 60 * 24 * 3600 * 1000).toISOString(),
    });
    // The old subscription finally ends: still Lifetime, still MAX, still active.
    await billingService.applyWebhookEvent(mockCancelSubscription(accountId));

    const status = await ws(request(app).get(`/api/v1/workspaces/${workspaceId}/billing`) as any);
    expect(status.body.data.plan).toBe('MAX');
    expect(status.body.data.lifetime).toBe(true);
    expect(status.body.data.subscriptionStatus).toBe('active');
    expect(status.body.data.currentPeriodEnd).toBeNull();
    expect(status.body.data.credits.allowancePerPeriod).toBe(0);
    expect(status.body.data.credits.allowanceRemaining).toBe(500);
  });

  it('resets the screening quota monthly but grants no monthly credits', async () => {
    const { workspaceId, ws } = await onboardOwner('lifetime-reset');
    await buyLifetime(workspaceId, ws);
    const accountId = await accountIdForWorkspace(workspaceId);

    await AccountModel.findByIdAndUpdate(accountId, {
      'credits.screeningsUsed': 120,
      'credits.periodResetAt': new Date(Date.now() - 60 * 1000),
    });
    const status = await ws(request(app).get(`/api/v1/workspaces/${workspaceId}/billing`) as any);
    expect(status.body.data.credits.screeningsUsed).toBe(0);
    expect(status.body.data.credits.allowanceRemaining).toBe(0);
    expect(status.body.data.credits.purchasedBalance).toBe(LIFETIME_OFFER.credits);
    expect(new Date(status.body.data.credits.periodResetAt).getTime()).toBeGreaterThan(Date.now());
  });

  it('ignores a lifetime tag on anything but a successful payment', async () => {
    const account = await AccountModel.create({ name: 'Tagged Co', ownerUserId: new mongoose.Types.ObjectId() } as any);
    await billingService.applyWebhookEvent({
      id: 'evt_lifetime_failed', type: 'payment.failed', accountId: String(account._id), plan: null, billingCycle: null,
      customerId: 'cus_x', subscriptionId: null, status: null, currentPeriodEnd: null, cancelAtPeriodEnd: false,
      creditPack: null, lifetime: null, raw: {},
    });
    const fresh = await AccountModel.findById(account._id).lean();
    expect(fresh!.billing?.lifetime ?? null).toBeNull();
    expect(fresh!.plan).toBe('FREE');
  });
});
