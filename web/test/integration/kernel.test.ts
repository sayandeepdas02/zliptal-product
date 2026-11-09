import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app';
import { tokenFor, workspaceFor } from '../helpers/fixtures';
import { connectDatabase, disconnectDatabase, mongoose } from '../../server/db/connect';

const app = createTestApp();

beforeAll(async () => {
  await connectDatabase();
  await mongoose.connection.dropDatabase();
});
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

describe('route kernel', () => {
  it('answers 401 with the standard envelope when there is no token', async () => {
    const res = await request(app).get('/api/v1/jobs');
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
  });

  it('rejects an invalid token', async () => {
    const res = await request(app).get('/api/v1/jobs').set('Authorization', 'Bearer not-a-token');
    expect(res.status).toBe(401);
  });

  it('echoes the request id and generates one when absent', async () => {
    const withId = await request(app).get('/api/v1/meta').set('x-request-id', 'abc-123');
    expect(withId.headers['x-request-id']).toBe('abc-123');
    const without = await request(app).get('/api/v1/meta');
    expect(without.headers['x-request-id']).toMatch(/[0-9a-f-]{36}/);
  });

  it('403s a workspace route when no workspace is supplied', async () => {
    const token = await tokenFor(app, 'nows@test.com');
    const res = await request(app).get('/api/v1/jobs').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('403s a workspace the caller is not a member of', async () => {
    const owner = await tokenFor(app, 'owner-a@test.com');
    const { workspaceId } = await workspaceFor(app, owner, 'Owner A Co');
    const stranger = await tokenFor(app, 'stranger@test.com');
    const res = await request(app).get('/api/v1/jobs').set('Authorization', `Bearer ${stranger}`).set('X-Workspace-Id', workspaceId);
    expect(res.status).toBe(403);
  });

  it('answers SUBSCRIPTION_REQUIRED without an active subscription', async () => {
    const token = await tokenFor(app, 'nosub@test.com');
    const onboard = await request(app).post('/api/v1/workspaces/onboarding').set('Authorization', `Bearer ${token}`).send({ name: 'No Sub', company: 'No Sub Co' });
    const res = await request(app).get('/api/v1/jobs').set('Authorization', `Bearer ${token}`).set('X-Workspace-Id', onboard.body.data.id);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('SUBSCRIPTION_REQUIRED');
  });

  it('answers PLAN_UPGRADE_REQUIRED when the plan lacks the feature', async () => {
    const token = await tokenFor(app, 'pro@test.com');
    const { ws } = await workspaceFor(app, token, 'Pro Co', 'PRO');
    const res = await ws(request(app).get('/api/v1/sourcing/lists'));
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('PLAN_UPGRADE_REQUIRED');
    expect(res.body.error.details.flag).toBe('TALENT_SOURCING');
  });

  it('answers 422 VALIDATION_ERROR with per-field details', async () => {
    const token = await tokenFor(app, 'val@test.com');
    const res = await request(app).post('/api/v1/workspaces/onboarding').set('Authorization', `Bearer ${token}`).send({});
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(Array.isArray(res.body.error.details)).toBe(true);
  });

  it('answers 400 for a malformed JSON body', async () => {
    const res = await request(app).post('/api/v1/auth/test-token').set('Content-Type', 'application/json').send('{bad json');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });

  it('answers 404 NOT_FOUND from a service as an envelope', async () => {
    const token = await tokenFor(app, 'nf@test.com');
    const { ws } = await workspaceFor(app, token, 'NF Co');
    const res = await ws(request(app).get('/api/v1/jobs/000000000000000000000000'));
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('refuses test tokens in production regardless of AUTH_ALLOW_TEST_TOKENS', async () => {
    const { __resetConfig, config } = await import('../../server/config/env');
    const prev = { NODE_ENV: process.env.NODE_ENV, NEXT_PHASE: process.env.NEXT_PHASE };
    (process.env as Record<string, string>).NODE_ENV = 'production';
    process.env.NEXT_PHASE = 'phase-production-build'; // skip the runtime secret checks
    __resetConfig();
    try {
      expect(config.auth.allowTestTokens).toBe(false);
    } finally {
      (process.env as Record<string, string>).NODE_ENV = prev.NODE_ENV!;
      if (prev.NEXT_PHASE === undefined) delete process.env.NEXT_PHASE;
      __resetConfig();
    }
  });

  it('serves public GET routes cross-origin (CORS) and answers preflight', async () => {
    const pre = await request(app).options('/api/v1/public/careers/some-company').set('Origin', 'https://example.org');
    expect(pre.status).toBe(204);
    expect(pre.headers['access-control-allow-origin']).toBe('*');
    const get = await request(app).get('/api/v1/public/jobs/nope/nope').set('Origin', 'https://example.org');
    expect(get.status).toBe(404);
    expect(get.headers['access-control-allow-origin']).toBe('*');
    // Authenticated routes get no CORS headers.
    const priv = await request(app).get('/api/v1/jobs').set('Origin', 'https://example.org');
    expect(priv.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('serves /api/health with a database check', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ status: 'ok', db: 'ok' });
  });
});
