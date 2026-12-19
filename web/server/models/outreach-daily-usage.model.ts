import { Schema, type InferSchemaType, type Model } from 'mongoose';
import { model, models } from '../db/model';

/**
 * Outreach emails queued per ACCOUNT per UTC day — an atomic counter so the
 * daily sending cap (PLAN_DAILY_OUTREACH_CAP) can't be exceeded by concurrent
 * campaign sends racing a count-then-insert check. The cap is a plan limit, and
 * the plan belongs to the account, so all of an account's workspaces draw from
 * one counter (per-workspace counters let N workspaces send N× the cap).
 */
const outreachDailyUsageSchema = new Schema(
  {
    accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true },
    /**
     * The workspace that opened the day's row. Informational only; still written
     * so the legacy unique (workspaceId, day) index — dropped by the next
     * `npm run db:indexes` — can't reject rows during a rolling deploy.
     */
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', default: null },
    /** UTC calendar day, YYYY-MM-DD. */
    day: { type: String, required: true },
    count: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, collection: 'outreach_daily_usage' },
);

// Partial so rows written before the move to accounts (no accountId; they expire
// within 3 days) can't block the index build.
outreachDailyUsageSchema.index(
  { accountId: 1, day: 1 },
  { unique: true, partialFilterExpression: { accountId: { $type: 'objectId' } } },
);
// Old day buckets are useless once the day is over — let Mongo expire them.
outreachDailyUsageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 3 * 86400 });

export type OutreachDailyUsageDoc = InferSchemaType<typeof outreachDailyUsageSchema>;
export const OutreachDailyUsageModel =
  (models.OutreachDailyUsage as Model<OutreachDailyUsageDoc>) ||
  model<OutreachDailyUsageDoc>('OutreachDailyUsage', outreachDailyUsageSchema);
