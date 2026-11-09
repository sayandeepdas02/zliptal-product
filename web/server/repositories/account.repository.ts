import { AccountModel, type AccountDoc } from '../models/account.model';
import { WorkspaceModel } from '../models/workspace.model';
import { WorkspaceMemberModel } from '../models/workspace-member.model';
import { AccountMemberModel } from '../models/account-member.model';
import { PLAN_CREDIT_ALLOWANCE } from '../../lib/shared';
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

export const accountRepository = {
  create: (data: Partial<AccountDoc>) => AccountModel.create(data),
  findById: (id: string) => AccountModel.findById(id),
  findByClerkOrgId: (clerkOrgId: string) => AccountModel.findOne({ clerkOrgId }),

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
    if (fast?.accountId) return AccountModel.findById(fast.accountId);

    const ws = await WorkspaceModel.findById(workspaceId);
    if (!ws) return null;
    if (ws.accountId) return AccountModel.findById(ws.accountId);

    // Link the workspace to an account that already exists (re-read after the
    // claim so a concurrent winner is honoured).
    const linkWorkspace = async (accountId: string) => {
      await WorkspaceModel.findOneAndUpdate({ _id: ws._id, accountId: null }, { $set: { accountId } });
      const fresh = await WorkspaceModel.findById(ws._id).select('accountId').lean();
      return AccountModel.findById(fresh?.accountId ? String(fresh.accountId) : accountId);
    };

    // If an account already exists for this workspace's Clerk org, reuse it — the
    // unique clerkOrgId index would reject a duplicate create (E11000), which
    // would otherwise leave billing/gating unable to resolve the account.
    if (ws.clerkOrgId) {
      const existing = await AccountModel.findOne({ clerkOrgId: ws.clerkOrgId });
      if (existing) return linkWorkspace(String(existing._id));
    }

    const plan = ((ws.plan as WorkspacePlan) ?? 'FREE') as WorkspacePlan;
    const allowance = PLAN_CREDIT_ALLOWANCE[plan] ?? 0;

    let account;
    try {
      account = await AccountModel.create({
        name: ws.name,
        ownerUserId: ws.createdBy,
        clerkOrgId: ws.clerkOrgId ?? null,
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
      // A concurrent self-heal already created the org's account — reuse the
      // winner instead of failing on the unique clerkOrgId index.
      if ((err as { code?: number }).code === 11000 && ws.clerkOrgId) {
        const winner = await AccountModel.findOne({ clerkOrgId: ws.clerkOrgId });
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

  /**
   * Atomically set clerkOrgId on the account that owns the workspace matched by
   * slug — but only if that account hasn't been linked to a Clerk org yet. Used
   * by the Clerk sync to associate an org with an account (best-effort).
   */
  claimClerkOrgIdByWorkspaceSlug: async (slug: string, clerkOrgId: string) => {
    const ws = await WorkspaceModel.findOne({ slug }).select('accountId').lean();
    if (!ws?.accountId) return null;
    return AccountModel.findOneAndUpdate(
      { _id: ws.accountId, clerkOrgId: null },
      { clerkOrgId },
      { new: true },
    );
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
