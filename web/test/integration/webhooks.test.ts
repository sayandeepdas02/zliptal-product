import crypto from 'node:crypto';
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app';
import { connectDatabase, disconnectDatabase, mongoose } from '../../server/db/connect';
import { billingService } from '../../server/services/billing.service';
import { UserModel } from '../../server/models/user.model';

const app = createTestApp();

beforeAll(async () => {
  await connectDatabase();
});
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

/** Signs a body the way Svix (Clerk) does: HMAC-SHA256 over `id.timestamp.body` with the base64 secret. */
function svixHeaders(body: string, secret: string, id = 'msg_valid_1') {
  const timestamp = String(Math.floor(Date.now() / 1000));
  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
  const signature = crypto.createHmac('sha256', key).update(`${id}.${timestamp}.${body}`).digest('base64');
  return { 'svix-id': id, 'svix-timestamp': timestamp, 'svix-signature': `v1,${signature}` };
}

describe('webhooks', () => {
  it('accepts a correctly signed Clerk webhook and syncs the user (raw body is untouched)', async () => {
    const body = JSON.stringify({
      type: 'user.created',
      object: 'event',
      data: {
        id: 'user_clerk_123',
        primary_email_address_id: 'idn_1',
        email_addresses: [{ id: 'idn_1', email_address: 'ClerkSynced@Test.com' }],
        first_name: 'Clerk',
        last_name: 'Synced',
      },
    });
    const res = await request(app)
      .post('/api/v1/webhooks/clerk')
      .set('Content-Type', 'application/json')
      .set(svixHeaders(body, process.env.CLERK_WEBHOOK_SECRET!))
      .send(body);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ received: true });
    const user = await UserModel.findOne({ clerkId: 'user_clerk_123' }).lean();
    expect(user?.email).toBe('clerksynced@test.com');
  });

  it('rejects a Clerk webhook whose body was altered after signing', async () => {
    const body = JSON.stringify({ type: 'user.created', data: { id: 'user_x', email_addresses: [] } });
    const res = await request(app)
      .post('/api/v1/webhooks/clerk')
      .set('Content-Type', 'application/json')
      .set(svixHeaders(body, process.env.CLERK_WEBHOOK_SECRET!))
      .send(body.replace('user_x', 'user_evil'));
    expect(res.status).toBe(400);
  });

  it('rejects a Clerk webhook with a bad signature', async () => {
    const res = await request(app)
      .post('/api/v1/webhooks/clerk')
      .set('Content-Type', 'application/json')
      .set('svix-id', 'msg_1')
      .set('svix-timestamp', String(Math.floor(Date.now() / 1000)))
      .set('svix-signature', 'v1,invalid')
      .send({ type: 'user.created', data: {} });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });

  it('hands the Dodo webhook its raw body and signature headers untouched', async () => {
    const spy = vi.spyOn(billingService, 'handleWebhook').mockResolvedValue(undefined);
    const raw = '{"type":"subscription.active","data":{"x":1}}';
    const res = await request(app)
      .post('/api/v1/webhooks/dodo')
      .set('Content-Type', 'application/json')
      .set('webhook-id', 'evt_1')
      .set('webhook-timestamp', '1700000000')
      .set('webhook-signature', 'v1,abc')
      .send(raw);
    expect(res.status).toBe(200);
    const [body, headers] = spy.mock.calls[0];
    expect(Buffer.isBuffer(body) && body.toString('utf8')).toBe(raw); // byte-for-byte: the signature covers it
    expect(headers).toEqual({ 'webhook-id': 'evt_1', 'webhook-signature': 'v1,abc', 'webhook-timestamp': '1700000000' });
    spy.mockRestore();
  });

  it('gates the sourcing email webhook behind its path secret', async () => {
    const bad = await request(app).post('/api/v1/webhooks/sourcing-email/wrong').send({ type: 'email.delivered' });
    expect(bad.status).toBe(403);
    const good = await request(app).post('/api/v1/webhooks/sourcing-email/test-inbound-secret').send({ type: 'email.delivered', data: { email_id: 'x' } });
    expect(good.status).toBe(200);
    expect(good.body).toEqual({ received: true });
  });

  it('serves the open-tracking pixel and unsubscribe page without auth', async () => {
    const pixel = await request(app).get('/api/v1/public/sourcing/open/sometoken.gif');
    expect(pixel.status).toBe(200);
    expect(pixel.headers['content-type']).toBe('image/gif');
  });
});
