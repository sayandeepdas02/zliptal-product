import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app';
import { connectDatabase, disconnectDatabase, mongoose } from '../../server/db/connect';
import { activateSubscription } from './helpers/activate-subscription';
import { ApiKeyModel } from '../../server/models/api-key.model';
import { WorkspaceMemberModel } from '../../server/models/workspace-member.model';
import { AccountModel } from '../../server/models/account.model';
import { WorkspaceModel } from '../../server/models/workspace.model';
import { PLAN_CREDIT_ALLOWANCE } from '../../lib/shared';

const app = createTestApp();
const PROMPT = 'Senior Software Engineer with 4+ years of experience in Rust based in Bangalore';

async function tokenFor(email: string, name?: string) {
  const res = await request(app).post('/api/v1/auth/test-token').send({ email, name });
  return res.body.data.token as string;
}

async function onboard(token: string, name: string, company: string) {
  const res = await request(app).post('/api/v1/workspaces/onboarding').set('Authorization', `Bearer ${token}`).send({ name, company });
  if (!res.body?.data) throw new Error(`onboard failed ${res.status}: ${JSON.stringify(res.body)}`);
  return res.body.data.id as string;
}

/** A browser-style (session token) call scoped to a workspace. */
const asUser = (token: string, workspaceId: string) => (r: request.Test) =>
  r.set('Authorization', `Bearer ${token}`).set('X-Workspace-Id', workspaceId);

const withKey = (key: string) => (r: request.Test) => r.set('Authorization', `Bearer ${key}`);

async function makeKey(token: string, workspaceId: string, body: Record<string, unknown> = {}) {
  const res = await asUser(token, workspaceId)(request(app).post('/api/v1/api-keys').send({ name: 'test key', ...body }) as any);
  if (res.status !== 201) throw new Error(`create key failed ${res.status}: ${JSON.stringify(res.body)}`);
  return res.body.data as { id: string; token: string; scopes: string[]; prefix: string };
}

let ownerToken: string;

beforeAll(async () => {
  await connectDatabase('mongodb://127.0.0.1:27017/zliptal_test_apikeys');
  await mongoose.connection.dropDatabase();
  ownerToken = await tokenFor('apikeys-owner@test.com', 'Key Owner');
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

describe('API keys', () => {
  it('creates a key, shows the token once, and lists only the prefix', async () => {
    const ws = await onboard(ownerToken, 'Keys WS', 'KeysCo');
    await activateSubscription(ws, 'MAX');
    const key = await makeKey(ownerToken, ws, { scopes: ['read'] });

    expect(key.token).toMatch(/^zlp_live_[A-Za-z0-9_-]{43}$/);
    expect(key.token.startsWith(key.prefix)).toBe(true);

    const list = await asUser(ownerToken, ws)(request(app).get('/api/v1/api-keys') as any);
    expect(list.status).toBe(200);
    expect(JSON.stringify(list.body)).not.toContain(key.token);
    expect(list.body.data[0].prefix).toBe(key.prefix);

    // Stored hashed, never in clear.
    const stored = await ApiKeyModel.findById(key.id).lean();
    expect(stored?.hash).toBeTruthy();
    expect(JSON.stringify(stored)).not.toContain(key.token);
  });

  it('is closed by default: routes without an apiKey option refuse keys, and keys cannot mint keys', async () => {
    const ws = await onboard(ownerToken, 'Closed WS', 'ClosedCo');
    await activateSubscription(ws, 'MAX');
    const key = await makeKey(ownerToken, ws, { scopes: ['read', 'sourcing:use', 'pipeline:write', 'outreach:send'] });

    for (const [method, path] of [
      ['get', '/api/v1/api-keys'],
      ['get', `/api/v1/workspaces/${ws}`],
      ['get', `/api/v1/workspaces/${ws}/members`],
      ['get', '/api/v1/auth/me'],
      ['get', '/api/v1/analytics'],
    ] as const) {
      const res = await withKey(key.token)((request(app) as any)[method](path));
      expect(res.status, `${method} ${path}`).toBe(403);
      expect(res.body.error.code).toBe('API_KEY_NOT_ALLOWED');
    }
    const mint = await withKey(key.token)(request(app).post('/api/v1/api-keys').send({ name: 'x' }) as any);
    expect(mint.status).toBe(403);
  });

  it('enforces scopes on the routes that are open to keys', async () => {
    const ws = await onboard(ownerToken, 'Scope WS', 'ScopeCo');
    await activateSubscription(ws, 'MAX');
    const readOnly = await makeKey(ownerToken, ws, { scopes: ['read'] });

    const usage = await withKey(readOnly.token)(request(app).get('/api/v1/usage') as any);
    expect(usage.status).toBe(200);
    expect(usage.body.data.key.scopes).toEqual(['read']);
    expect(usage.body.data.credits.total).toBe(PLAN_CREDIT_ALLOWANCE.MAX);

    const jobs = await withKey(readOnly.token)(request(app).get('/api/v1/jobs') as any);
    expect(jobs.status).toBe(200);

    const search = await withKey(readOnly.token)(request(app).post('/api/v1/sourcing/search').send({ prompt: PROMPT }) as any);
    expect(search.status).toBe(403);
    expect(search.body.error.code).toBe('API_KEY_NOT_ALLOWED');
    expect(search.body.error.details.requiredScope).toBe('sourcing:use');

    // Sending email needs its own scope, which the default key does not have.
    const defaults = await makeKey(ownerToken, ws, {});
    expect(defaults.scopes).toEqual(['read', 'sourcing:use']);
    const campaign = await withKey(defaults.token)(request(app).post('/api/v1/sourcing/campaigns').send({}) as any);
    expect(campaign.status).toBe(403);
    expect(campaign.body.error.code).toBe('API_KEY_NOT_ALLOWED');
  });

  it('rejects revoked, expired, unknown keys and keys of users who left the workspace', async () => {
    const ws = await onboard(ownerToken, 'Dead WS', 'DeadCo');
    await activateSubscription(ws, 'MAX');

    const revoked = await makeKey(ownerToken, ws, { scopes: ['read'] });
    const del = await asUser(ownerToken, ws)(request(app).delete(`/api/v1/api-keys/${revoked.id}`) as any);
    expect(del.status).toBe(200);
    expect((await withKey(revoked.token)(request(app).get('/api/v1/usage') as any)).status).toBe(401);

    const expired = await makeKey(ownerToken, ws, { scopes: ['read'] });
    await ApiKeyModel.findByIdAndUpdate(expired.id, { expiresAt: new Date(Date.now() - 1000) });
    expect((await withKey(expired.token)(request(app).get('/api/v1/usage') as any)).status).toBe(401);

    expect((await withKey('zlp_live_' + 'x'.repeat(43))(request(app).get('/api/v1/usage') as any)).status).toBe(401);

    const left = await makeKey(ownerToken, ws, { scopes: ['read'] });
    expect((await withKey(left.token)(request(app).get('/api/v1/usage') as any)).status).toBe(200);
    await WorkspaceMemberModel.deleteMany({ workspaceId: ws });
    expect((await withKey(left.token)(request(app).get('/api/v1/usage') as any)).status).toBe(401);
  });

  it('is pinned to its workspace', async () => {
    const wsA = await onboard(ownerToken, 'Pin A', 'PinCo');
    await activateSubscription(wsA, 'MAX');
    const key = await makeKey(ownerToken, wsA, { scopes: ['read'] });
    const other = await withKey(key.token)(request(app).get('/api/v1/usage').set('X-Workspace-Id', '64b0000000000000000000aa') as any);
    expect(other.status).toBe(403);
  });

  it('lets a viewer hold only read scope', async () => {
    const ws = await onboard(ownerToken, 'Viewer WS', 'ViewerCo');
    await activateSubscription(ws, 'MAX');
    const viewerToken = await tokenFor('apikeys-viewer@test.com', 'Viewer');
    const me = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${viewerToken}`);
    await WorkspaceMemberModel.create({ workspaceId: ws, userId: me.body.data.user.id, role: 'viewer' });

    const denied = await asUser(viewerToken, ws)(request(app).post('/api/v1/api-keys').send({ name: 'v', scopes: ['sourcing:use'] }) as any);
    expect(denied.status).toBe(403);
    const ok = await asUser(viewerToken, ws)(request(app).post('/api/v1/api-keys').send({ name: 'v', scopes: ['read'] }) as any);
    expect(ok.status).toBe(201);
  });
});

describe('Sourcing spend safety', () => {
  it('estimates for free and explains when an account cannot search', async () => {
    // A fresh user: workspaces of one owner share one account, and the others here are on MAX.
    const estToken = await tokenFor('estimate-user@test.com', 'Estimate User');
    const ws = await onboard(estToken, 'Est WS', 'EstCo');
    const key = await makeKey(estToken, ws, { scopes: ['read', 'sourcing:use'] });

    // Unsubscribed: not eligible, with a reason, and nothing is charged.
    const free = await withKey(key.token)(request(app).post('/api/v1/sourcing/estimate').send({ size: 10 }) as any);
    expect(free.status).toBe(200);
    expect(free.body.data.eligible).toBe(false);
    expect(free.body.data.reason).toBeTruthy();
    expect(free.body.data.maxCredits).toBe(15);

    await activateSubscription(ws, 'MAX');
    const paid = await withKey(key.token)(request(app).post('/api/v1/sourcing/estimate').send({ size: 25 }) as any);
    expect(paid.body.data.eligible).toBe(true);
    expect(paid.body.data.maxCredits).toBe(38);
    expect(paid.body.data.balance.total).toBe(PLAN_CREDIT_ALLOWANCE.MAX);
    expect(paid.body.data.usingStarterGrant).toBe(false);
  });

  it('refuses before charging when over X-Max-Credits or the key daily limit', async () => {
    const ws = await onboard(ownerToken, 'Spend WS', 'SpendCo');
    await activateSubscription(ws, 'MAX');
    const key = await makeKey(ownerToken, ws, { scopes: ['read', 'sourcing:use'], dailyCreditLimit: 40 });
    const usage = () => withKey(key.token)(request(app).get('/api/v1/usage') as any);
    const before = (await usage()).body.data.credits.total;

    const tooCostly = await withKey(key.token)(
      request(app).post('/api/v1/sourcing/search').set('X-Max-Credits', '10').send({ prompt: PROMPT }) as any,
    );
    expect(tooCostly.status).toBe(403);
    expect(tooCostly.body.error.code).toBe('SPEND_LIMIT_EXCEEDED');
    expect((await usage()).body.data.credits.total).toBe(before);

    const first = await withKey(key.token)(request(app).post('/api/v1/sourcing/search').send({ prompt: PROMPT }) as any);
    expect(first.status).toBe(200);
    const charged = first.body.data.creditsCharged as number;
    expect(charged).toBeGreaterThan(0);

    // The daily limit counts what was actually spent.
    const after = (await usage()).body.data;
    expect(after.key.spentToday).toBe(charged);
    const second = await withKey(key.token)(request(app).post('/api/v1/sourcing/search').send({ prompt: PROMPT + ' again' }) as any);
    if (charged + 38 > 40) {
      expect(second.status).toBe(403);
      expect(second.body.error.code).toBe('SPEND_LIMIT_EXCEEDED');
    }
  });

  it('does not charge twice when a search is retried with the same Idempotency-Key', async () => {
    const ws = await onboard(ownerToken, 'Idem WS', 'IdemCo');
    await activateSubscription(ws, 'MAX');
    const key = await makeKey(ownerToken, ws, { scopes: ['read', 'sourcing:use'] });
    const usage = async () => (await withKey(key.token)(request(app).get('/api/v1/usage') as any)).body.data.credits.total as number;

    const start = await usage();
    const send = () => withKey(key.token)(request(app).post('/api/v1/sourcing/search').set('Idempotency-Key', 'retry-1').send({ prompt: PROMPT }) as any);
    const a = await send();
    expect(a.status).toBe(200);
    const afterFirst = await usage();
    expect(afterFirst).toBeLessThan(start);

    const b = await send();
    expect(b.status).toBe(200);
    expect(b.body.data.search.id).toBe(a.body.data.search.id);
    expect(b.body.data.creditsCharged).toBe(0);
    expect(await usage()).toBe(afterFirst);

    // A different key is a different search.
    const c = await withKey(key.token)(request(app).post('/api/v1/sourcing/search').set('Idempotency-Key', 'retry-2').send({ prompt: PROMPT }) as any);
    expect(c.body.data.search.id).not.toBe(a.body.data.search.id);
  });
});

describe('Device login and the starter grant', () => {
  const exchange = (deviceCode: string) => request(app).post('/api/v1/oauth/token').send({ deviceCode });

  async function startLogin(body: Record<string, unknown> = {}) {
    const res = await request(app).post('/api/v1/oauth/device/code').send({ clientName: 'Test CLI', ...body });
    expect(res.status).toBe(201);
    return res.body.data as { deviceCode: string; userCode: string; verificationUriComplete: string; interval: number };
  }

  it('logs in end to end and hands the token over exactly once', async () => {
    const token = await tokenFor('device-owner@test.com', 'Device Owner');
    const ws = await onboard(token, 'Device WS', 'DeviceCo');
    await activateSubscription(ws, 'MAX');
    const login = await startLogin();
    expect(login.userCode).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    expect(login.verificationUriComplete).toContain(`code=${login.userCode}`);

    // Not approved yet: pending, then told to slow down if it polls again straight away.
    const pending = await exchange(login.deviceCode);
    expect(pending.status).toBe(400);
    expect(pending.body.error.details.error).toBe('authorization_pending');
    const fast = await exchange(login.deviceCode);
    expect(fast.body.error.details.error).toBe('slow_down');

    const lookup = await request(app).get(`/api/v1/oauth/device/lookup?userCode=${login.userCode}`).set('Authorization', `Bearer ${token}`);
    expect(lookup.status).toBe(200);
    expect(lookup.body.data.clientName).toBe('Test CLI');

    const approve = await request(app)
      .post('/api/v1/oauth/device/approve')
      .set('Authorization', `Bearer ${token}`)
      .send({ userCode: login.userCode.toLowerCase(), workspaceId: ws, scopes: ['read'] });
    expect(approve.status).toBe(200);

    const done = await exchange(login.deviceCode);
    expect(done.status).toBe(200);
    expect(done.body.data.token).toMatch(/^zlp_live_/);
    expect(done.body.data.scopes).toEqual(['read']);
    expect(done.body.data.workspaceId).toBe(ws);

    // The minted key works, with only the approved scope.
    expect((await withKey(done.body.data.token)(request(app).get('/api/v1/usage') as any)).status).toBe(200);
    expect((await withKey(done.body.data.token)(request(app).post('/api/v1/sourcing/estimate').send({}) as any)).status).toBe(200);
    expect((await withKey(done.body.data.token)(request(app).post('/api/v1/sourcing/search').send({ prompt: PROMPT }) as any)).status).toBe(403);

    // A second collection of the same code fails: the token is not stored anywhere.
    const again = await exchange(login.deviceCode);
    expect(again.status).toBe(400);
    expect(again.body.error.details.error).toBe('invalid_grant');
  });

  it('refuses scopes the client did not ask for, wrong codes, other people\'s workspaces and denied logins', async () => {
    const token = await tokenFor('device-guard@test.com', 'Device Guard');
    const ws = await onboard(token, 'Guard WS', 'GuardCo');
    const stranger = await tokenFor('device-stranger@test.com', 'Stranger');
    const login = await startLogin({ scopes: ['read'] });

    const extra = await request(app).post('/api/v1/oauth/device/approve').set('Authorization', `Bearer ${token}`)
      .send({ userCode: login.userCode, workspaceId: ws, scopes: ['read', 'outreach:send'] });
    expect(extra.status).toBe(400);

    const notMember = await request(app).post('/api/v1/oauth/device/approve').set('Authorization', `Bearer ${stranger}`)
      .send({ userCode: login.userCode, workspaceId: ws, scopes: ['read'] });
    expect(notMember.status).toBe(403);

    const wrong = await request(app).post('/api/v1/oauth/device/approve').set('Authorization', `Bearer ${token}`)
      .send({ userCode: 'ZZZZ-ZZZZ', workspaceId: ws, scopes: ['read'] });
    expect(wrong.status).toBe(404);

    const anon = await request(app).post('/api/v1/oauth/device/approve').send({ userCode: login.userCode, workspaceId: ws, scopes: ['read'] });
    expect(anon.status).toBe(401);

    await request(app).post('/api/v1/oauth/device/deny').set('Authorization', `Bearer ${token}`).send({ userCode: login.userCode });
    const denied = await exchange(login.deviceCode);
    expect(denied.body.error.details.error).toBe('access_denied');

    const unknown = await exchange('d'.repeat(43));
    expect(unknown.body.error.details.error).toBe('invalid_grant');
  });

  it('gives the starter credits once, lets an unpaid account search with them, then asks for more', async () => {
    const token = await tokenFor('starter-user@test.com', 'Starter User');
    const ws = await onboard(token, 'Starter WS', 'StarterCo');

    // No plan and no grant: sourcing is closed.
    const before = await asUser(token, ws)(request(app).post('/api/v1/sourcing/parse').send({ prompt: PROMPT }) as any);
    expect(before.status).toBe(403);
    expect(before.body.error.code).toBe('SUBSCRIPTION_REQUIRED');

    const login = await startLogin();
    const approve = await request(app).post('/api/v1/oauth/device/approve').set('Authorization', `Bearer ${token}`)
      .send({ userCode: login.userCode, workspaceId: ws, scopes: ['read', 'sourcing:use'] });
    expect(approve.body.data.starterCredits).toBe(38);
    const { body } = await exchange(login.deviceCode);
    const key = body.data.token as string;

    const usage = await withKey(key)(request(app).get('/api/v1/usage') as any);
    expect(usage.body.data.credits.total).toBe(38);

    const est = await withKey(key)(request(app).post('/api/v1/sourcing/estimate').send({ size: 25 }) as any);
    expect(est.body.data.eligible).toBe(true);
    expect(est.body.data.usingStarterGrant).toBe(true);

    const search = await withKey(key)(request(app).post('/api/v1/sourcing/search').send({ prompt: PROMPT }) as any);
    expect(search.status).toBe(200);
    expect(search.body.data.contacts.length).toBeGreaterThan(0);

    // Sending email is not part of the grant: campaigns stay behind the paid plan.
    const key2 = await makeKey(token, ws, { scopes: ['read', 'outreach:send'] }).catch(() => null);
    if (key2) {
      const campaigns = await withKey(key2.token)(request(app).get('/api/v1/sourcing/campaigns') as any);
      expect(campaigns.status).toBe(403);
    }

    // A second login on the same account never grants again.
    const login2 = await startLogin();
    const again = await request(app).post('/api/v1/oauth/device/approve').set('Authorization', `Bearer ${token}`)
      .send({ userCode: login2.userCode, workspaceId: ws, scopes: ['read'] });
    expect(again.body.data.starterCredits).toBe(0);
    const account = await AccountModel.findOne({ _id: (await WorkspaceModel.findById(ws).lean())!.accountId }).lean();
    expect(account?.starterGrantAt).toBeTruthy();
    expect(account?.starterGrantKey).toBe('starteruser@test.com'.replace('starteruser', 'starter-user'));
  });

  it('gives nothing to disposable emails, to paid accounts, or twice to the same Gmail mailbox', async () => {
    const disposable = await tokenFor('someone@mailinator.com', 'Disposable');
    const wsD = await onboard(disposable, 'Disp WS', 'DispCo');
    const loginD = await startLogin();
    const resD = await request(app).post('/api/v1/oauth/device/approve').set('Authorization', `Bearer ${disposable}`)
      .send({ userCode: loginD.userCode, workspaceId: wsD, scopes: ['read'] });
    expect(resD.body.data.starterCredits).toBe(0);

    const paid = await tokenFor('paid-owner@test.com', 'Paid Owner');
    const wsP = await onboard(paid, 'Paid WS', 'PaidCo');
    await activateSubscription(wsP, 'PRO');
    const loginP = await startLogin();
    const resP = await request(app).post('/api/v1/oauth/device/approve').set('Authorization', `Bearer ${paid}`)
      .send({ userCode: loginP.userCode, workspaceId: wsP, scopes: ['read'] });
    expect(resP.body.data.starterCredits).toBe(0);

    const g1 = await tokenFor('Jane.Doe+one@gmail.com', 'Jane');
    const ws1 = await onboard(g1, 'Gmail 1', 'GmailCo');
    const l1 = await startLogin();
    const r1 = await request(app).post('/api/v1/oauth/device/approve').set('Authorization', `Bearer ${g1}`)
      .send({ userCode: l1.userCode, workspaceId: ws1, scopes: ['read'] });
    expect(r1.body.data.starterCredits).toBe(38);

    const g2 = await tokenFor('janedoe@googlemail.com', 'Jane Again');
    const ws2 = await onboard(g2, 'Gmail 2', 'GmailCo2');
    const l2 = await startLogin();
    const r2 = await request(app).post('/api/v1/oauth/device/approve').set('Authorization', `Bearer ${g2}`)
      .send({ userCode: l2.userCode, workspaceId: ws2, scopes: ['read'] });
    expect(r2.body.data.starterCredits).toBe(0);
  });
});
