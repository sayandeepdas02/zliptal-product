import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { connectDatabase, disconnectDatabase, mongoose } from '../../server/db/connect';
import { hit, RateLimitModel } from '../../server/ratelimit/mongo-limiter';

const bucket = { name: 'unit', windowMs: 60_000, max: 2, message: 'slow down' };

beforeAll(async () => {
  await connectDatabase();
  await RateLimitModel.deleteMany({});
});
afterAll(async () => {
  await RateLimitModel.deleteMany({});
  await mongoose.connection.close();
  await disconnectDatabase();
});

describe('mongo rate limiter', () => {
  it('counts hits per key within the window', async () => {
    expect(await hit(bucket, '1.1.1.1')).toBe(1);
    expect(await hit(bucket, '1.1.1.1')).toBe(2);
    expect(await hit(bucket, '1.1.1.1')).toBe(3); // over the max of 2: the caller turns this into a 429
  });

  it('keeps keys and buckets separate', async () => {
    expect(await hit(bucket, '2.2.2.2')).toBe(1);
    expect(await hit({ ...bucket, name: 'other' }, '1.1.1.1')).toBe(1);
  });

  it('stays correct under concurrent first hits', async () => {
    const counts = await Promise.all(Array.from({ length: 8 }, () => hit(bucket, '3.3.3.3')));
    expect([...counts].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
});
