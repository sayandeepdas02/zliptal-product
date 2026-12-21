import { config } from '../config/env';
import { AppError } from '../utils/errors';
import { RateLimitModel } from '../models/rate-limit.model';

export { RateLimitModel };

/**
 * Fixed-window rate limiter backed by MongoDB (no extra vendor). One atomic
 * upsert-increment per check; a TTL index removes finished windows. Buckets and
 * limits are the ones the Express API used (express-rate-limit).
 */
export interface Bucket {
  name: string;
  windowMs: number;
  max: number;
  message: string;
}

const DEFAULT_MESSAGE = 'Too many requests, please slow down';

export const BUCKETS = {
  general: { name: 'general', windowMs: 60_000, max: 300, message: DEFAULT_MESSAGE },
  auth: { name: 'auth', windowMs: 15 * 60_000, max: 30, message: 'Too many attempts' },
  publicApply: { name: 'apply', windowMs: 60_000, max: 10, message: 'Too many applications from this network' },
  upload: { name: 'upload', windowMs: 60_000, max: 20, message: DEFAULT_MESSAGE },
  ai: { name: 'ai', windowMs: 60_000, max: 20, message: 'AI is busy, try again shortly' },
  /** Per API key (keyed by key id), on top of the per-IP general limit. */
  apiKey: { name: 'api-key', windowMs: 60_000, max: config.apiAccess.keyRateLimitPerMin, message: 'API key rate limit reached, slow down' },
  /** Creating device codes, per IP. */
  deviceCode: { name: 'device-code', windowMs: 15 * 60_000, max: 20, message: 'Too many login attempts, try again later' },
  /** Entering device user codes, per user: stops guessing someone else's pending code. */
  deviceApprove: { name: 'device-approve', windowMs: 15 * 60_000, max: 10, message: 'Too many code attempts, try again later' },
  /** Campaign test sends: members' own inboxes only, never a bulk channel. */
  testEmail: { name: 'test-email', windowMs: 60 * 60_000, max: 10, message: 'Test email limit reached — try again in an hour' },
} satisfies Record<string, Bucket>;

export type BucketName = keyof typeof BUCKETS;

async function increment(id: string, expireAt: Date): Promise<number> {
  const doc = await RateLimitModel.findOneAndUpdate(
    { _id: id },
    { $inc: { count: 1 }, $setOnInsert: { expireAt } },
    { upsert: true, new: true },
  ).lean<{ count: number }>();
  return doc?.count ?? 1;
}

/** Counts one hit for `key` in `bucket`; returns the count in the current window. Throws on database errors. */
export async function hit(bucket: Bucket, key: string): Promise<number> {
  const windowIndex = Math.floor(Date.now() / bucket.windowMs);
  const id = `${bucket.name}:${key}:${windowIndex}`;
  const expireAt = new Date((windowIndex + 1) * bucket.windowMs + 60_000);
  try {
    return await increment(id, expireAt);
  } catch (err) {
    // Two concurrent first hits can race on the upsert; the second retry sees the document.
    if ((err as { code?: number }).code === 11000) return increment(id, expireAt);
    throw err;
  }
}

/**
 * Counts one hit for `key` in the named bucket and throws a 429 `RATE_LIMITED` AppError when over the limit.
 * Disabled under test (as before) and fails OPEN if the database errors, so a limiter outage never takes the API down.
 */
export async function consumeRateLimit(bucketName: BucketName, key: string): Promise<void> {
  if (config.isTest) return;
  const bucket: Bucket = BUCKETS[bucketName];
  let count: number;
  try {
    count = await hit(bucket, key);
  } catch {
    return;
  }
  if (count > bucket.max) {
    throw new AppError('RATE_LIMITED', bucket.message, 429);
  }
}
