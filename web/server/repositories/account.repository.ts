import type { HydratedDocument } from 'mongoose';
import { AccountModel, type AccountDoc } from '../models/account.model';
import { WorkspaceModel } from '../models/workspace.model';
import { WorkspaceMemberModel } from '../models/workspace-member.model';
import { AccountMemberModel } from '../models/account-member.model';
import { ACTIVE_BILLING_STATUSES, PLAN_CREDIT_ALLOWANCE } from '../../lib/shared';
import type { WorkspacePlan, BillingSubscriptionStatus, BillingCycle } from '../../lib/shared';

export interface ApplySubscriptionInput {
  /** Omit to leave the account's current plan untouched (e.g. a past_due status update). */
  plan?: WorkspacePlan;
  /** Omit to leave the account's current billing cycle untouched. */
  billingCycle?: BillingCycle;
  customerId: string | null;
  subscriptionId: string | null;
  subscriptionStatus: BillingSubscriptionStatus;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
}

type LiveAccount = HydratedDocument<AccountDoc>;

/** Paying (or Lifetime): the account that must win when a person ended up with several. */
function isEntitled(a: Pick<AccountDoc, 'plan' | 'billing'>): boolean {
  return (
    a.plan !== 'FREE' ||
    Boolean(a.billing?.lifetime?.purchasedAt) ||
    ACTIVE_BILLING_STATUSES.includes((a.billing?.subscriptionStatus ?? 'none') as (typeof ACTIVE_BILLING_STATUSES)[number])
  );
}

/** A never-used duplicate: unpaid, no Dodo customer or subscription, no purchased credits. Safe to fold into the owner's real account. */
function isEmptyDuplicate(a: Pick<AccountDoc, 'plan' | 'billing' | 'credits'>): boolean {
  return (
    !isEntitled(a) &&
    !a.billing?.customerId &&
    !a.billing?.subscriptionId &&
    (a.credits?.purchasedBalance ?? 0) === 0
  );
}

/**
 * The account that represents a person: a paying one if they have any, else the oldest.
 * Deterministic, so every caller agrees on which one workspaces should hang off.
 */
async function pickPrimaryForOwner(ownerUserId: unknown) {
  const live = await AccountModel.find({ ownerUserId, mergedIntoAccountId: null }).sort({ _id: 1 });
  return live.find((a) => isEntitled(a)) ?? live[0] ?? null;
}

/**
 * Self-heal for legacy data: a workspace created before accounts were shared can sit on its
 * own empty, unpaid account (so it shows the paywall even though its owner pays). When the
 * workspace's account is such a duplicate and the same person owns a better one, fold the
 * duplicate into it: workspaces and members move over and the duplicate becomes a tombstone
 * (the same shape consolidate-accounts leaves). Entitled accounts cost nothing here.
 * Idempotent and race-safe: every step is a conditional update that a second caller repeats harmlessly.
 */
async function reconcileDuplicate(account: LiveAccount): Promise<LiveAccount> {
  if (isEntitled(account) || account.mergedIntoAccountId) {
    if (!account.mergedIntoAccountId) return account;
    return (await AccountModel.findById(account.mergedIntoAccountId)) ?? account;
  }
  const primary = await pickPrimaryForOwner(account.ownerUserId);
  if (!primary || primary._id.equals(account._id) || !isEmptyDuplicate(account)) return account;

  const lifetime = Boolean(primary.billing?.lifetime?.purchasedAt);
  await WorkspaceModel.updateMany({ accountId: account._id }, { $set: { accountId: primary._id, plan: primary.plan, lifetime } });
  const members = await AccountMemberModel.find({ accountId: account._id }).lean();
  if (members.length) {
    await AccountMemberModel.bulkWrite(
      members.map((m) => ({
        updateOne: {
          filter: { accountId: primary._id, userId: m.userId },
          update: { $setOnInsert: { accountId: primary._id, userId: m.userId, role: m.role, clerkMembershipId: m.clerkMembershipId ?? null } },
          upsert: true,
        },
      })),
    );
  }
  await AccountModel.updateOne({ _id: account._id, mergedIntoAccountId: null }, { $set: { mergedIntoAccountId: primary._id } });
  return primary;
}

export const accountRepository = {
  create: (data: Partial<AccountDoc>) => AccountModel.create(data),
  findById: (id: string) => AccountModel.findById(id),
  findByClerkOrgId: (clerkOrgId: string) => AccountModel.findOne({ clerkOrgId }),

  /**
   * The account a user owns. One person = one account (they sign up once, and every
   * workspace they create hangs off it), so this is deterministic: the oldest by _id
   * if legacy data left a user with several (the consolidation script merges those).
   * Accounts already merged into another (tombstones) are never returned: their
   * owner's live account may well be a newer one.
   */
  findByOwner: (userId: string) => pickPrimaryForOwner(userId),

  /**
   * Return the user's account, creating it only if they own none. Creating a
   * workspace must never mint a second account — billing, plan and credits belong
   * to the account, and a workspace is just a folder inside it.
   *
   * Race-safe: the unique `ownerUserId_live_unique` index rejects a concurrent
   * second insert (we then return the winner). Until that index has been built
   * in an environment, a post-insert re-read does the same job — if a concurrent
   * call also created one, keep the oldest and discard ours (brand new, empty).
   */
  findOrCreateForOwner: async (userId: string, name: string, logoUrl?: string | null) => {
    const live = () => pickPrimaryForOwner(userId);
    const existing = await live();
    if (existing) return existing;

    let created;
    try {
      // A new account's public identity is chosen now (the first workspace's name and logo) and
      // then belongs to the company, not to that workspace.
      created = await AccountModel.create({
        name,
        ownerUserId: userId as unknown as AccountDoc['ownerUserId'],
        company: { name, logoUrl: logoUrl || null, initializedAt: new Date() },
      });
    } catch (err) {
      if ((err as { code?: number }).code === 11000) {
        const winner = await live();
        if (winner) return winner;
      }
      throw err;
    }
    const oldest = await live();
    if (oldest && !oldest._id.equals(created._id)) {
      await AccountModel.deleteOne({ _id: created._id });
      return oldest;
    }
    return created;
  },

  /** Map accountId → ownerUserId for the given accounts (for the workspace list's isAccountOwner flag). */
  ownersByAccountIds: async (accountIds: string[]): Promise<Map<string, string>> => {
    if (accountIds.length === 0) return new Map();
    const rows = await AccountModel.find({ _id: { $in: accountIds } }).select('ownerUserId').lean();
    return new Map(rows.map((a) => [String(a._id), String(a.ownerUserId)]));
  },

  /** Whether `userId` owns the billing account of the workspace (false if it has none yet). */
  isOwnerOfWorkspaceAccount: async (workspaceId: string, userId: string): Promise<boolean> => {
    const ws = await WorkspaceModel.findById(workspaceId).select('accountId').lean();
    if (!ws?.accountId) return false;
    const account = await AccountModel.findById(ws.accountId).select('ownerUserId').lean();
    return account != null && String(account.ownerUserId) === userId;
  },

  /** Resolve the account that owns a workspace (the billing/entitlement authority for that tenant). */
  findByWorkspaceId: async (workspaceId: string) => {
    const ws = await WorkspaceModel.findById(workspaceId).select('accountId').lean();
    if (!ws?.accountId) return null;
    return AccountModel.findById(ws.accountId);
  },

  /**
   * Resolve the workspace's account, provisioning one on the fly if it doesn't
   * exist yet. This makes the account tier self-healing: a workspace created
   * before the backfill migration ran (or on a partially-migrated deployment)
   * still resolves a valid account on first access instead of hard-failing.
   * Idempotent and race-safe — it only claims the workspace if still unclaimed.
   */
  ensureForWorkspace: async (workspaceId: string) => {
    const fast = await WorkspaceModel.findById(workspaceId).select('accountId').lean();
    if (fast?.accountId) {
      const linked = await AccountModel.findById(fast.accountId);
      return linked ? reconcileDuplicate(linked) : null;
    }

    const ws = await WorkspaceModel.findById(workspaceId);
    if (!ws) return null;
    if (ws.accountId) {
      const linked = await AccountModel.findById(ws.accountId);
      return linked ? reconcileDuplicate(linked) : null;
    }

    // Link the workspace to an account that already exists (re-read after the
    // claim so a concurrent winner is honoured).
    const linkWorkspace = async (accountId: string) => {
      await WorkspaceModel.findOneAndUpdate({ _id: ws._id, accountId: null }, { $set: { accountId } });
      const fresh = await WorkspaceModel.findById(ws._id).select('accountId').lean();
      return AccountModel.findById(fresh?.accountId ? String(fresh.accountId) : accountId);
    };

    // An unlinked workspace belongs to its creator's account — never mint a second
    // one (that would hand them a second, empty billing account and a second paywall).
    const ownerAccount = await pickPrimaryForOwner(ws.createdBy);
    if (ownerAccount) return linkWorkspace(String(ownerAccount._id));

    const plan = ((ws.plan as WorkspacePlan) ?? 'FREE') as WorkspacePlan;
    const allowance = PLAN_CREDIT_ALLOWANCE[plan] ?? 0;

    let account;
    try {
      account = await AccountModel.create({
        name: ws.name,
        ownerUserId: ws.createdBy,
        plan,
        billing: ws.billing ?? {},
        credits: {
          allowanceRemaining: allowance,
          allowancePerPeriod: allowance,
          // A yearly plan's period end is a year away but the allowance resets monthly.
          periodResetAt:
            ws.billing?.billingCycle === 'ANNUAL'
              ? new Date(new Date().setMonth(new Date().getMonth() + 1))
              : ws.billing?.currentPeriodEnd
                ? new Date(ws.billing.currentPeriodEnd)
                : null,
          purchasedBalance: 0,
        },
      });
    } catch (err) {
      // The creator's account appeared concurrently (unique owner index) — join it.
      if ((err as { code?: number }).code === 11000) {
        const winner = await AccountModel.findOne({ ownerUserId: ws.createdBy, mergedIntoAccountId: null });
        if (winner) return linkWorkspace(String(winner._id));
      }
      throw err;
    }

    // Copy the workspace's members onto the account BEFORE linking the workspace,
    // so no caller ever observes a linked account with incomplete membership. On
    // any failure (or a lost claim race) remove the partial account + members.
    const cleanup = async () => {
      await AccountMemberModel.deleteMany({ accountId: account._id });
      await AccountModel.deleteOne({ _id: account._id });
    };

    let claimLost = false;
    try {
      const members = await WorkspaceMemberModel.find({ workspaceId: ws._id }).lean();
      if (members.length) {
        await AccountMemberModel.bulkWrite(
          members.map((m) => ({
            updateOne: {
              filter: { accountId: account._id, userId: m.userId },
              update: {
                $setOnInsert: { accountId: account._id, userId: m.userId },
                $set: { role: m.role, clerkMembershipId: m.clerkMembershipId ?? null },
              },
              upsert: true,
            },
          })),
        );
      }

      // Atomically claim the workspace; if another request beat us to it, we lose.
      const claimed = await WorkspaceModel.findOneAndUpdate(
        { _id: ws._id, accountId: null },
        { $set: { accountId: account._id } },
        { new: true },
      );
      claimLost = !claimed;
    } catch (err) {
      await cleanup();
      throw err;
    }

    if (claimLost) {
      await cleanup();
      const fresh = await WorkspaceModel.findById(ws._id).select('accountId').lean();
      return fresh?.accountId ? AccountModel.findById(fresh.accountId) : null;
    }

    return account;
  },

  applySubscription: (accountId: string, input: ApplySubscriptionInput) => {
    const set: Record<string, unknown> = {
      'billing.customerId': input.customerId,
      'billing.subscriptionId': input.subscriptionId,
      'billing.subscriptionStatus': input.subscriptionStatus,
      'billing.currentPeriodEnd': input.currentPeriodEnd ? new Date(input.currentPeriodEnd) : null,
      'billing.cancelAtPeriodEnd': input.cancelAtPeriodEnd,
    };
    if (input.plan) set.plan = input.plan;
    if (input.billingCycle) set['billing.billingCycle'] = input.billingCycle;
    return AccountModel.findByIdAndUpdate(accountId, set, { new: true });
  },

  /**
   * Record a subscription event on a Lifetime account: keep the old subscription's id and
   * cancel flag for reference, but never touch plan, status, cycle or period.
   */
  noteSubscriptionOnLifetime: (accountId: string, input: { subscriptionId: string | null; cancelAtPeriodEnd: boolean }) =>
    AccountModel.findByIdAndUpdate(
      accountId,
      { $set: { 'billing.subscriptionId': input.subscriptionId, 'billing.cancelAtPeriodEnd': input.cancelAtPeriodEnd } },
      { new: true },
    ),

  /**
   * Switch an account to the one-time Lifetime plan: MAX, active, no cycle, no period end.
   * Keeps any existing subscriptionId (so the caller can cancel it) and customerId.
   */
  applyLifetime: (accountId: string, input: { paymentId: string | null; customerId: string | null }) => {
    const set: Record<string, unknown> = {
      plan: 'MAX',
      'billing.subscriptionStatus': 'active',
      'billing.billingCycle': null,
      'billing.currentPeriodEnd': null,
      'billing.cancelAtPeriodEnd': false,
      'billing.lifetime': { purchasedAt: new Date(), paymentId: input.paymentId },
    };
    return AccountModel.findOneAndUpdate(
      { _id: accountId },
      // customerId only fills a gap — an existing Dodo customer stays the billing contact.
      [{ $set: { ...set, 'billing.customerId': { $ifNull: ['$billing.customerId', input.customerId] } } }],
      { new: true },
    );
  },

  /** Ops: undo a Lifetime purchase (chargeback / manual revoke) — back to FREE. */
  revokeLifetime: (accountId: string) =>
    AccountModel.findByIdAndUpdate(
      accountId,
      {
        $set: {
          plan: 'FREE',
          'billing.subscriptionStatus': 'cancelled',
          'billing.lifetime': null,
          'billing.currentPeriodEnd': null,
        },
      },
      { new: true },
    ),
};
