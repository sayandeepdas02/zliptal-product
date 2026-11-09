import mongoose, { Schema } from 'mongoose';

/** One counter per (bucket, client key, time window); a TTL index removes finished windows. See ratelimit/mongo-limiter.ts. */
const schema = new Schema(
  { _id: { type: String, required: true }, count: { type: Number, default: 0 }, expireAt: { type: Date, required: true } },
  { collection: 'rate_limits', versionKey: false },
);
schema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });

export const RateLimitModel = mongoose.models.RateLimit || mongoose.model('RateLimit', schema);
