import { Schema, type InferSchemaType, type Model } from 'mongoose';
import { model, models } from '../db/model';
import { WORKSPACE_PLANS, BILLING_SUBSCRIPTION_STATUSES, BILLING_CYCLES } from '../../lib/shared';

/**
 * The billing/subscription state — same shape that used to live embedded on the
 * Workspace. It now lives on the Account so a single subscription can span
 * multiple workspaces (credits + plan are pooled per account, not per workspace).
 */
const billingSchema = new Schema(
  {
    customerId: { type: String, default: null },
    subscriptionId: { type: String, default: null },
    subscriptionStatus: { type: String, enum: BILLING_SUBSCRIPTION_STATUSES, default: 'none' },
    /** Null until a subscription has actually started — no cycle to speak of on FREE. */
    billingCycle: { type: String, enum: BILLING_CYCLES, default: null },
    currentPeriodEnd: { type: Date, default: null },
    cancelAtPeriodEnd: { type: Boolean, default: false },
    /**
     * Set once the one-time Lifetime plan is bought. While set, the account is MAX and
     * 'active' forever: subscription webhooks (e.g. the old subscription ending) never
     * change its plan, status or allowance.
     */
    lifetime: {
      type: new Schema(
        { purchasedAt: { type: Date, default: null }, paymentId: { type: String, default: null } },
        { _id: false },
      ),
      default: null,
    },
  },
  { _id: false },
);

/**
 * AI-credit balance, pooled per account. Two buckets:
 *  - allowance: the monthly grant from the plan (Pro 250 / Max 500). Resets each
 *    billing period; unused allowance expires.
 *  - purchased: top-up packs. Never expires; only spent once the allowance for the
 *    period is exhausted.
 * Consumption spends `allowanceRemaining` first, then `purchasedBalance`.
 */
const creditsSchema = new Schema(
  {
    allowanceRemaining: { type: Number, default: 0, min: 0 },
    /** The plan's monthly allowance, cached so a reset can restore it without re-deriving. */
    allowancePerPeriod: { type: Number, default: 0, min: 0 },
    /** When the allowance next resets — anchored to billing.currentPeriodEnd. */
    periodResetAt: { type: Date, default: null },
    purchasedBalance: { type: Number, default: 0, min: 0 },
    /** AI-screened applicants used this period against PLAN_SCREENING_QUOTA; resets with the allowance. */
    screeningsUsed: { type: Number, default: 0, min: 0 },
  },
  { _id: false },
);

/**
 * The company's public identity: the name, logo and careers URL that candidates see on the
 * careers page, application pages and emails. It belongs to the account (one company, however
 * many workspaces it organises its hiring into), so renaming or re-branding a workspace never
 * changes it. Only the account owner (the admin) can edit it.
 *
 * Existing accounts start without it: the first read adopts their current public identity
 * (see company.service `ensure`) and stamps `initializedAt`, after which workspace edits no
 * longer flow through.
 */
const companySchema = new Schema(
  {
    name: { type: String, default: null, trim: true },
    logoUrl: { type: String, default: null },
    /** The one public careers URL, /{careersSlug}/careers. Unique across accounts. */
    careersSlug: { type: String, default: null },
    /** Earlier careers URLs (changed, or inherited from sibling workspaces): they keep resolving and redirect to the current one. */
    careersSlugAliases: { type: [String], default: [] },
    /** The workspace whose careers-page content (headline, sections) is the account's careers page. */
    careersWorkspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', default: null },
    /** Set once the account's identity has been adopted or chosen. Null on accounts that predate this field. */
    initializedAt: { type: Date, default: null },
  },
  { _id: false },
);

const accountSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    /** The user who created the account — always an account owner. */
    ownerUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    /** Optional 1:1 link to a Clerk organization (best-effort; nullable). */
    clerkOrgId: { type: String, default: null },
    /** Effective gate for feature access — only ever flipped by the billing webhook handler. */
    plan: { type: String, enum: WORKSPACE_PLANS, default: 'FREE' },
    billing: { type: billingSchema, default: () => ({}) },
    credits: { type: creditsSchema, default: () => ({}) },
    company: { type: companySchema, default: () => ({}) },
    /**
     * Set when this account was a duplicate (legacy: one account per workspace)
     * folded into its owner's surviving account by consolidate-accounts. The row
     * is kept as a tombstone so a late billing webhook carrying this id can be
     * redirected to the survivor instead of being lost.
     */
    mergedIntoAccountId: { type: Schema.Types.ObjectId, ref: 'Account', default: null },
    /** When the one-time sourcing starter grant was given to this account (null: never). Doubles as the idempotency guard. */
    starterGrantAt: { type: Date, default: null },
    /** Normalised owner email the starter grant was given for; unique, so aliases of one address get it once. */
    starterGrantKey: { type: String, default: null },
    /** Accounts merged into this one whose purchased credits were already moved here (idempotency guard). */
    mergedFromAccountIds: { type: [Schema.Types.ObjectId], default: [] },
  },
  { timestamps: true, collection: 'accounts' },
);

// Partial (not sparse) so multiple accounts with clerkOrgId === null never
// collide — only real string org ids are indexed for uniqueness.
accountSchema.index({ clerkOrgId: 1 }, { unique: true, partialFilterExpression: { clerkOrgId: { $type: 'string' } } });
accountSchema.index({ starterGrantKey: 1 }, { unique: true, partialFilterExpression: { starterGrantKey: { $type: 'string' } } });
// One careers URL per account, unique across accounts (partial so unset slugs never collide).
accountSchema.index({ 'company.careersSlug': 1 }, { unique: true, partialFilterExpression: { 'company.careersSlug': { $type: 'string' } } });
accountSchema.index({ 'company.careersSlugAliases': 1 });
// One live account per owner (a person signs up once; all their workspaces share
// it). Merged-away duplicates (mergedIntoAccountId set) are exempt. Build it with
// `npm run db:indexes` only after consolidate:accounts has merged legacy duplicates
// — including any owner it skipped — or the build fails on them.
accountSchema.index(
  { ownerUserId: 1 },
  { unique: true, name: 'ownerUserId_live_unique', partialFilterExpression: { mergedIntoAccountId: null } },
);

export type AccountDoc = InferSchemaType<typeof accountSchema>;
export const AccountModel =
  (models.Account as Model<AccountDoc>) || model<AccountDoc>('Account', accountSchema);
