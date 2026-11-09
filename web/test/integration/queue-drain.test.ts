import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app';
import { connectDatabase, disconnectDatabase, mongoose } from '../../server/db/connect';
import { jobQueue } from '../../server/queue/job-queue';
import { JobQueueModel } from '../../server/models/job-queue.model';
import { drain } from '../../server/queue/drain';
import { handlers } from '../../server/queue/handlers';
import { mockOutbox } from '../../server/integrations';

const app = createTestApp();

beforeAll(async () => {
  await connectDatabase();
  await JobQueueModel.syncIndexes(); // the idempotency key relies on a unique partial index
});
beforeEach(async () => {
  await JobQueueModel.deleteMany({});
  mockOutbox.length = 0;
});
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

describe('queue drain (replaces the Render worker)', () => {
  it('runs due jobs and marks them completed', async () => {
    await jobQueue.enqueue('SEND_EMAIL', { to: 'a@test.com', subject: 'Hi', html: '<p>Hi</p>', text: 'Hi' });
    const result = await drain();
    expect(result).toEqual({ processed: 1, remaining: 0 });
    expect((await JobQueueModel.findOne({ type: 'SEND_EMAIL' }).lean())!.status).toBe('COMPLETED');
    expect(mockOutbox.some((m: any) => m.to === 'a@test.com')).toBe(true);
  });

  it('is idempotent on the idempotency key', async () => {
    const a = await jobQueue.enqueue('SEND_EMAIL', { to: 'b@test.com', subject: 's', html: 'h', text: 't' }, { idempotencyKey: 'same' });
    const b = await jobQueue.enqueue('SEND_EMAIL', { to: 'b@test.com', subject: 's', html: 'h', text: 't' }, { idempotencyKey: 'same' });
    expect(b).toBe(a);
    expect(await JobQueueModel.countDocuments({ idempotencyKey: 'same' })).toBe(1);
  });

  it('retries with backoff, then dead-letters when attempts are exhausted', async () => {
    // A handler that always fails (the mock email provider never does).
    const spy = vi.spyOn(handlers as any, 'SEND_EMAIL').mockRejectedValue(new Error('provider down'));
    await jobQueue.enqueue('SEND_EMAIL', { to: 'x@test.com', subject: 's', html: 'h', text: 't' }, { maxAttempts: 2 });
    await drain();
    let job = (await JobQueueModel.findOne({ type: 'SEND_EMAIL' }).lean())!;
    expect(job.status).toBe('PENDING'); // scheduled for retry
    expect(job.attempts).toBe(1);
    expect(new Date(job.runAt).getTime()).toBeGreaterThan(Date.now());
    await JobQueueModel.updateOne({ _id: job._id }, { $set: { runAt: new Date(Date.now() - 1000) } });
    await drain();
    job = (await JobQueueModel.findOne({ type: 'SEND_EMAIL' }).lean())!;
    expect(job.status).toBe('DEAD');
    spy.mockRestore();
  });

  it('does not run jobs that are not due yet', async () => {
    await jobQueue.enqueue('SEND_EMAIL', { to: 'later@test.com', subject: 's', html: 'h', text: 't' }, { runAt: new Date(Date.now() + 60_000) });
    expect(await drain()).toEqual({ processed: 0, remaining: 0 });
  });

  it('recovers jobs stuck in PROCESSING after a crash', async () => {
    await JobQueueModel.create({
      type: 'SEND_EMAIL',
      payload: { to: 'stuck@test.com', subject: 's', html: 'h', text: 't' },
      status: 'PROCESSING',
      runAt: new Date(Date.now() - 3_600_000),
      lockedAt: new Date(Date.now() - 3_600_000),
      lockedBy: 'dead-worker',
      maxAttempts: 4,
    });
    const result = await drain();
    expect(result.processed).toBe(1);
    expect(mockOutbox.some((m: any) => m.to === 'stuck@test.com')).toBe(true);
  });

  it('stops at the time budget and reports what remains', async () => {
    for (let i = 0; i < 3; i++) await jobQueue.enqueue('SEND_EMAIL', { to: `n${i}@test.com`, subject: 's', html: 'h', text: 't' });
    const result = await drain({ budgetMs: 0 });
    expect(result.processed).toBe(0);
    expect(result.remaining).toBe(3);
  });
});

describe('/api/internal/queue/drain', () => {
  it('is disabled until a CRON_SECRET is configured and rejects a wrong secret', async () => {
    expect((await request(app).get('/api/internal/queue/drain')).status).toBe(401);
    expect((await request(app).get('/api/internal/queue/drain').set('Authorization', 'Bearer wrong')).status).toBe(401);
  });

  it('drains with the right secret', async () => {
    await jobQueue.enqueue('SEND_EMAIL', { to: 'cron@test.com', subject: 's', html: 'h', text: 't' });
    const res = await request(app).get('/api/internal/queue/drain').set('Authorization', 'Bearer test-cron-secret');
    expect(res.status).toBe(200);
    expect(res.body.data.processed).toBe(1);
  });
});
