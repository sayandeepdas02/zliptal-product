import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app';
import { connectDatabase, disconnectDatabase, mongoose } from '../../server/db/connect';
import { WebhookEndpointModel } from '../../server/models/webhook-endpoint.model';
import { WebhookDeliveryModel } from '../../server/models/webhook-delivery.model';
import { mockOutbox } from '../../server/integrations';
import { processOnce } from '../../server/queue/drain';
import { sendWebhookHandler } from '../../server/queue/handlers/send-webhook';
import { signPayload } from '../../server/services/webhook-endpoint.service';
import { logger } from '../../server/utils/logger';
import { activateSubscription } from './helpers/activate-subscription';

// No real DNS in tests: every hostname resolves to nothing, which the SSRF check treats as "not private".
vi.mock('node:dns/promises', () => ({ default: { resolve4: async () => [], resolve6: async () => [] } }));

const app = createTestApp();

async function tokenFor(email: string, name?: string) {
  const res = await request(app).post('/api/v1/auth/test-token').send({ email, name });
  return res.body.data.token as string;
}

async function onboard(email: string, company: string) {
  const token = await tokenFor(email, company);
  const res = await request(app).post('/api/v1/workspaces/onboarding').set('Authorization', `Bearer ${token}`).send({ name: company, company });
  const workspaceId = res.body.data.id as string;
  await activateSubscription(workspaceId);
  const as = (r: request.Test) => r.set('Authorization', `Bearer ${token}`).set('X-Workspace-Id', workspaceId);
  return { token, workspaceId, as };
}

async function invite(owner: Awaited<ReturnType<typeof onboard>>, email: string, role: string) {
  await owner.as(request(app).post(`/api/v1/workspaces/${owner.workspaceId}/invites`).send({ email, role }) as any);
  while (await processOnce()) { /* drain */ }
  const sent = [...mockOutbox].reverse().find((e) => e.to === email);
  const inviteToken = sent!.text!.match(/\/accept-invite\/(\S+)/)![1];
  const userToken = await tokenFor(email);
  await request(app).post(`/api/v1/invites/${inviteToken}/accept`).set('Authorization', `Bearer ${userToken}`).send();
  return userToken;
}

const ctx = { attempts: 1, maxAttempts: 5, logger } as any;
const jobPayload = (endpointId: string, workspaceId: string, eventId: string) => ({
  webhookEndpointId: endpointId,
  workspaceId,
  eventType: 'job.created',
  eventId,
  payload: { title: 'Engineer' },
  entityType: 'job',
  entityId: 'job1',
  occurredAt: new Date().toISOString(),
});

beforeAll(async () => {
  await connectDatabase('mongodb://127.0.0.1:27017/zliptal_test_webhook_endpoints');
  await mongoose.connection.dropDatabase();
});
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});
afterEach(() => vi.restoreAllMocks());

describe('outbound webhook endpoints (integration)', () => {
  it('shows the secret once, never leaks it, and limits the API to admins', async () => {
    const owner = await onboard('wh-owner@test.com', 'Whco');
    const recruiter = await invite(owner, 'wh-recruiter@test.com', 'recruiter');

    const created = await owner.as(request(app).post('/api/v1/webhook-endpoints').send({ url: 'https://hooks.example.com/z', eventTypes: ['job.created'] }) as any);
    expect(created.status).toBe(201);
    const secret = created.body.data.secret as string;
    expect(secret).toMatch(/^whsec_/);
    expect(created.body.data.secretHint).toBe(`…${secret.slice(-4)}`);
    const id = created.body.data.id as string;

    // List and update never carry the secret.
    const list = await owner.as(request(app).get('/api/v1/webhook-endpoints') as any);
    expect(JSON.stringify(list.body)).not.toContain(secret);
    expect(list.body.data[0].secret).toBeUndefined();
    const patched = await owner.as(request(app).patch(`/api/v1/webhook-endpoints/${id}`).send({ description: 'HRIS sync' }) as any);
    expect(patched.status).toBe(200);
    expect(JSON.stringify(patched.body)).not.toContain(secret);

    // Rotating returns a new secret once.
    const rotated = await owner.as(request(app).post(`/api/v1/webhook-endpoints/${id}/rotate-secret`) as any);
    expect(rotated.body.data.secret).toMatch(/^whsec_/);
    expect(rotated.body.data.secret).not.toBe(secret);

    // Validation and permissions.
    expect((await owner.as(request(app).post('/api/v1/webhook-endpoints').send({ url: 'http://insecure.example.com', eventTypes: ['job.created'] }) as any)).status).toBe(422);
    expect((await owner.as(request(app).post('/api/v1/webhook-endpoints').send({ url: 'https://localhost/x', eventTypes: ['job.created'] }) as any)).status).toBe(400);
    const asRecruiter = (r: request.Test) => r.set('Authorization', `Bearer ${recruiter}`).set('X-Workspace-Id', owner.workspaceId);
    expect((await asRecruiter(request(app).get('/api/v1/webhook-endpoints') as any)).status).toBe(403);
  });

  it('keeps one delivery id across retries and signs each delivery', async () => {
    const owner = await onboard('wh-retry@test.com', 'Retryco');
    const created = await owner.as(request(app).post('/api/v1/webhook-endpoints').send({ url: 'https://hooks.example.com/r', eventTypes: ['job.created'] }) as any);
    const id = created.body.data.id as string;
    const secret = created.body.data.secret as string;

    const calls: Array<{ headers: Record<string, string>; body: string }> = [];
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url, init) => {
      calls.push({ headers: init!.headers as Record<string, string>, body: String(init!.body) });
      return new Response('nope', { status: 500 });
    });

    const payload = jobPayload(id, owner.workspaceId, 'evt123');
    await expect(sendWebhookHandler(payload, ctx)).rejects.toThrow(/HTTP 500/);
    await expect(sendWebhookHandler(payload, ctx)).rejects.toThrow(/HTTP 500/);

    expect(calls).toHaveLength(2);
    expect(calls[0].headers['X-Zliptal-Delivery']).toBe('evt_evt123');
    expect(calls[1].headers['X-Zliptal-Delivery']).toBe('evt_evt123');
    expect(calls[0].headers['X-Zliptal-Signature']).toBe(`sha256=${signPayload(secret, calls[0].body)}`);

    const deliveries = await owner.as(request(app).get(`/api/v1/webhook-endpoints/${id}/deliveries`) as any);
    expect(deliveries.body.data).toHaveLength(2);
    expect(deliveries.body.data[0].deliveryId).toBe('evt_evt123');
    expect(deliveries.body.data[0].status).toBe('FAILED');
  });

  it('switches an endpoint off after repeated failures and a success resets the streak', async () => {
    const owner = await onboard('wh-auto@test.com', 'Autoco');
    const created = await owner.as(request(app).post('/api/v1/webhook-endpoints').send({ url: 'https://hooks.example.com/a', eventTypes: ['job.created'] }) as any);
    const id = created.body.data.id as string;

    // A success wipes the streak.
    await WebhookEndpointModel.updateOne({ _id: id }, { 'stats.consecutiveFailures': 10 });
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('ok', { status: 200 }));
    await sendWebhookHandler(jobPayload(id, owner.workspaceId, 'ok1'), ctx);
    expect((await WebhookEndpointModel.findById(id).lean())!.stats!.consecutiveFailures).toBe(0);

    // The failure that reaches the limit switches it off, and the UI can see why.
    await WebhookEndpointModel.updateOne({ _id: id }, { 'stats.consecutiveFailures': 24 });
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('down', { status: 503 }));
    await expect(sendWebhookHandler(jobPayload(id, owner.workspaceId, 'bad1'), ctx)).rejects.toThrow(/HTTP 503/);
    const list = await owner.as(request(app).get('/api/v1/webhook-endpoints') as any);
    expect(list.body.data[0].enabled).toBe(false);
    expect(list.body.data[0].autoDisabledAt).toBeTruthy();

    // Switching it back on clears the flag and the streak.
    const back = await owner.as(request(app).patch(`/api/v1/webhook-endpoints/${id}`).send({ enabled: true }) as any);
    expect(back.body.data.enabled).toBe(true);
    expect(back.body.data.autoDisabledAt).toBeNull();
    expect(back.body.data.stats.consecutiveFailures).toBe(0);
    await WebhookDeliveryModel.deleteMany({});
  });
});
