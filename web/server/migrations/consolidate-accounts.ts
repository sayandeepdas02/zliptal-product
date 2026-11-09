import type { Types } from 'mongoose';
import { AccountModel } from '../models/account.model';
import { AccountMemberModel } from '../models/account-member.model';
import { WorkspaceModel } from '../models/workspace.model';
import { CreditTransactionModel } from '../models/credit-transaction.model';
import { BillingEventModel } from '../models/billing-event.model';
import { ROLE_RANK } from '../../lib/shared';
import type { Role, WorkspacePlan } from '../../lib/shared';
import { hasLiveBilling } from '../utils/billing-status';

/**
 * Fold duplicate billing accounts into one per owner.
 *
 * Until workspaces started joining their owner's account, every workspace got
 * its own Account, so a user with three workspaces had three accounts (three
 * paywalls, three credit pools). This merges each owner's accounts into a
 * single survivor:
 *
 *  - survivor = the one account with live billing (a live subscription or a
 *    Lifetime purchase), else the oldest;
 *  - an owner with MORE than one is skipped and reported — two real payments
 *    (two subscriptions, or Lifetime plus a subscription) need a human to
 *    cancel/refund one, never an automatic merge;
 *  - each other account ("loser") is tombstoned (`mergedIntoAccountId`), its
 *    workspaces, members, ledger rows and billing events move to the survivor,
 *    and its purchased (paid, never-expiring) credits are added to the
 *    survivor. Its monthly allowance is dropped — the survivor already has the
 *    allowance its plan entitles.
 *
 * Every step is idempotent, so a run that crashes midway is finished by running
 * it again. A dry run computes the same report and writes nothing.
 */

type AccountLean = {
  _id: Types.ObjectId;
  name: string;
  ownerUserId: Types.ObjectId;
  plan?: string | null;
  billing?: {
    subscriptionId?: string | null;
    subscriptionStatus?: string | null;
    lifetime?: { purchasedAt?: Date | null } | null;
  } | null;
  credits?: { purchasedBalance?: number | null; allowanceRemaining?: number | null } | null;
  mergedFromAccountIds?: Types.ObjectId[] | null;
};

export interface ConsolidationGroupReport {
  ownerUserId: string;
  survivorId: string | null;
  mergedIds: string[];
  workspacesMoved: number;
  purchasedCreditsMoved: number;
  /** Set when the group was not merged; explains why. */
  skipped?: string;
  accounts: Array<{ id: string; name: string; plan: string; subscriptionStatus: string; subscriptionId: string | null }>;
}

export interface ConsolidationReport {
  dryRun: boolean;
  ownersWithDuplicates: number;
  ownersMerged: number;
  ownersSkipped: number;
  accountsMerged: number;
  workspacesMoved: number;
  purchasedCreditsMoved: number;
  groups: ConsolidationGroupReport[];
}

/** Survivor: the single live-billing account if there is one, else the oldest. Null when more than one is live. */
export function pickSurvivor(accounts: AccountLean[]): AccountLean | null {
  const live = accounts.filter(hasLiveBilling);
  if (live.length > 1) return null;
  if (live.length === 1) return live[0];
  return [...accounts].sort((a, b) => String(a._id).localeCompare(String(b._id)))[0];
}

function higherRole(a: Role, b: Role): Role {
  return ROLE_RANK[a] >= ROLE_RANK[b] ? a : b;
}

async function mergeInto(survivor: AccountLean, loser: AccountLean): Promise<{ workspaces: number; credits: number }> {
  const survivorId = survivor._id;
  const loserId = loser._id;

  // Order matters for crash-safety: the tombstone is written LAST, so a run that
  // dies midway leaves the loser un-tombstoned and the next run picks it up and
  // finishes it (every step below is idempotent).

  // 1. Workspaces join the survivor and take its plan (and Lifetime badge).
  //    After this nothing new is spent from the loser's pool.
  const ws = await WorkspaceModel.updateMany(
    { accountId: loserId },
    {
      $set: {
        accountId: survivorId,
        plan: (survivor.plan as WorkspacePlan) ?? 'FREE',
        lifetime: Boolean(survivor.billing?.lifetime?.purchasedAt),
      },
    },
  );

  // 2. Members: union, keeping the higher role if someone was on both.
  const loserMembers = await AccountMemberModel.find({ accountId: loserId }).lean();
  for (const m of loserMembers) {
    // eslint-disable-next-line no-await-in-loop
    const existing = await AccountMemberModel.findOne({ accountId: survivorId, userId: m.userId }).lean();
    const role = existing ? higherRole(existing.role as Role, m.role as Role) : (m.role as Role);
    // eslint-disable-next-line no-await-in-loop
    await AccountMemberModel.updateOne(
      { accountId: survivorId, userId: m.userId },
      {
        $setOnInsert: { accountId: survivorId, userId: m.userId },
        $set: { role, clerkMembershipId: existing?.clerkMembershipId ?? m.clerkMembershipId ?? null },
      },
      { upsert: true },
    );
  }
  await AccountMemberModel.deleteMany({ accountId: loserId });

  // 3. History follows the money: ledger rows (so a late refund of a loser
  //    charge lands on the survivor) and billing events (audit trail).
  await CreditTransactionModel.updateMany({ accountId: loserId }, { $set: { accountId: survivorId } });
  await BillingEventModel.updateMany({ accountId: loserId }, { $set: { accountId: survivorId } });

  // 4. Purchased credits. The guarded $inc records the loser in
  //    mergedFromAccountIds in the same atomic write, so a re-run never adds
  //    them twice; the loser is zeroed only afterwards.
  const fresh = await AccountModel.findById(loserId).lean();
  const purchased = fresh?.credits?.purchasedBalance ?? 0;
  let moved = 0;
  const updated = await AccountModel.findOneAndUpdate(
    { _id: survivorId, mergedFromAccountIds: { $ne: loserId } },
    { $inc: { 'credits.purchasedBalance': purchased }, $addToSet: { mergedFromAccountIds: loserId } },
    { new: true },
  );
  if (updated) {
    moved = purchased;
    if (purchased > 0) {
      try {
        await CreditTransactionModel.create({
          accountId: survivorId,
          delta: purchased,
          reason: 'MERGE',
          balanceAfter: (updated.credits?.allowanceRemaining ?? 0) + (updated.credits?.purchasedBalance ?? 0),
          idempotencyKey: `merge-${String(loserId)}-into-${String(survivorId)}`,
          meta: { mergedFromAccountId: String(loserId), mergedFromName: loser.name },
        });
      } catch (err) {
        if ((err as { code?: number }).code !== 11000) throw err;
      }
    }
  }
  // 5. Empty and tombstone the loser. From here a late billing webhook carrying
  //    its id is redirected to the survivor (see billingService).
  await AccountModel.updateOne(
    { _id: loserId },
    {
      $set: {
        mergedIntoAccountId: survivorId,
        plan: 'FREE',
        'credits.purchasedBalance': 0,
        'credits.allowanceRemaining': 0,
        'credits.allowancePerPeriod': 0,
        'credits.periodResetAt': null,
      },
    },
  );

  return { workspaces: ws.modifiedCount ?? 0, credits: moved };
}

export async function consolidateAccounts({ dryRun }: { dryRun: boolean }): Promise<ConsolidationReport> {
  const dupes = await AccountModel.aggregate<{ _id: Types.ObjectId; ids: Types.ObjectId[] }>([
    { $match: { mergedIntoAccountId: null } },
    { $group: { _id: '$ownerUserId', ids: { $push: '$_id' }, n: { $sum: 1 } } },
    { $match: { n: { $gt: 1 } } },
  ]);

  const report: ConsolidationReport = {
    dryRun,
    ownersWithDuplicates: dupes.length,
    ownersMerged: 0,
    ownersSkipped: 0,
    accountsMerged: 0,
    workspacesMoved: 0,
    purchasedCreditsMoved: 0,
    groups: [],
  };

  for (const group of dupes) {
    // eslint-disable-next-line no-await-in-loop
    const accounts = (await AccountModel.find({ _id: { $in: group.ids } }).lean()) as unknown as AccountLean[];
    const entry: ConsolidationGroupReport = {
      ownerUserId: String(group._id),
      survivorId: null,
      mergedIds: [],
      workspacesMoved: 0,
      purchasedCreditsMoved: 0,
      accounts: accounts.map((a) => ({
        id: String(a._id),
        name: a.name,
        plan: a.plan ?? 'FREE',
        subscriptionStatus: a.billing?.subscriptionStatus ?? 'none',
        subscriptionId: a.billing?.subscriptionId ?? null,
      })),
    };
    report.groups.push(entry);

    const survivor = pickSurvivor(accounts);
    if (!survivor) {
      entry.skipped = 'more than one live payment (subscription or Lifetime) — cancel/refund the duplicate by hand, then re-run';
      report.ownersSkipped++;
      continue;
    }
    entry.survivorId = String(survivor._id);
    const losers = accounts.filter((a) => !a._id.equals(survivor._id));

    for (const loser of losers) {
      entry.mergedIds.push(String(loser._id));
      if (dryRun) {
        // eslint-disable-next-line no-await-in-loop
        entry.workspacesMoved += await WorkspaceModel.countDocuments({ accountId: loser._id });
        entry.purchasedCreditsMoved += loser.credits?.purchasedBalance ?? 0;
        continue;
      }
      // eslint-disable-next-line no-await-in-loop
      const r = await mergeInto(survivor, loser);
      entry.workspacesMoved += r.workspaces;
      entry.purchasedCreditsMoved += r.credits;
    }

    report.ownersMerged++;
    report.accountsMerged += entry.mergedIds.length;
    report.workspacesMoved += entry.workspacesMoved;
    report.purchasedCreditsMoved += entry.purchasedCreditsMoved;
  }

  return report;
}
