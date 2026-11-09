import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { connectDatabase, disconnectDatabase, mongoose } from '../../server/db/connect';
import '../../server/models';
import { UserModel } from '../../server/models/user.model';
import { AccountModel } from '../../server/models/account.model';
import { AccountMemberModel } from '../../server/models/account-member.model';
import { WorkspaceModel } from '../../server/models/workspace.model';
import { CreditTransactionModel } from '../../server/models/credit-transaction.model';
import { BillingEventModel } from '../../server/models/billing-event.model';
import { consolidateAccounts } from '../../server/migrations/consolidate-accounts';
import { accountRepository } from '../../server/repositories/account.repository';
import { billingService } from '../../server/services/billing.service';
import { creditsService } from '../../server/services/credits.service';
import type { BillingWebhookEvent } from '../../server/integrations/dodo/types';
import { creditsFor, PLAN_CREDIT_ALLOWANCE } from '../../lib/shared';
import type { Role, WorkspacePlan } from '../../lib/shared';

/**
 * Legacy data had one Account per workspace. consolidate-accounts folds each
 * owner's accounts into one so all their workspaces share a plan and credits.
 * Fixtures are written straight to the models because the app no longer
 * creates duplicates.
 */

let seq = 0;

async function makeUser(tag: string) {
  return UserModel.create({ email: `${tag}-${++seq}@test.com`, name: tag });
}

async function makeAccount(
  ownerId: unknown,
  opts: { plan?: WorkspacePlan; purchased?: number; subscriptionId?: string | null; status?: string } = {},
) {
  const plan = opts.plan ?? 'FREE';
  const allowance = PLAN_CREDIT_ALLOWANCE[plan];
  return AccountModel.create({
    name: `acct-${++seq}`,
    ownerUserId: ownerId,
    plan,
    billing: {
      subscriptionId: opts.subscriptionId ?? null,
      subscriptionStatus: opts.status ?? (opts.subscriptionId ? 'active' : 'none'),
      customerId: opts.subscriptionId ? `cus_${seq}` : null,
    },
    credits: { allowanceRemaining: allowance, allowancePerPeriod: allowance, purchasedBalance: opts.purchased ?? 0 },
  } as any);
}

async function makeWorkspace(ownerId: unknown, accountId: unknown, plan: WorkspacePlan = 'FREE') {
  const n = ++seq;
  return WorkspaceModel.create({ name: `ws-${n}`, slug: `ws-${n}`, createdBy: ownerId, accountId, plan } as any);
}

async function addAccountMember(accountId: unknown, userId: unknown, role: Role) {
  return AccountMemberModel.create({ accountId, userId, role } as any);
}

function webhook(overrides: Partial<BillingWebhookEvent>): BillingWebhookEvent {
  return {
    id: `evt_${++seq}`,
    type: 'subscription.active',
    accountId: null,
    plan: null,
    billingCycle: null,
    customerId: null,
    subscriptionId: null,
    status: null,
    currentPeriodEnd: null,
    cancelAtPeriodEnd: false,
    creditPack: null,
    lifetime: null,
    raw: {},
    ...overrides,
  };
}

beforeAll(async () => {
  await connectDatabase('mongodb://127.0.0.1:27017/zliptal_test_account_consolidation');
  await mongoose.connection.dropDatabase();
  // These fixtures recreate legacy data from before the one-live-account-per-owner
  // index existed (that index can only be built once this migration has run).
  await AccountModel.syncIndexes();
  await AccountModel.collection.dropIndex('ownerUserId_live_unique');
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

describe('consolidate-accounts', () => {
  it('dry run reports the merge and writes nothing', async () => {
    const owner = await makeUser('dry');
    const a = await makeAccount(owner._id);
    const b = await makeAccount(owner._id, { purchased: 40 });
    const wsB = await makeWorkspace(owner._id, b._id);

    const report = await consolidateAccounts({ dryRun: true });
    const group = report.groups.find((g) => g.ownerUserId === String(owner._id))!;
    expect(group.survivorId).toBe(String(a._id));
    expect(group.mergedIds).toEqual([String(b._id)]);
    expect(group.workspacesMoved).toBe(1);
    expect(group.purchasedCreditsMoved).toBe(40);

    expect(String((await WorkspaceModel.findById(wsB._id).lean())!.accountId)).toBe(String(b._id));
    expect((await AccountModel.findById(b._id).lean())!.mergedIntoAccountId).toBeNull();
    expect((await AccountModel.findById(a._id).lean())!.credits!.purchasedBalance).toBe(0);

    // Leave nothing behind for the other tests' report assertions.
    await consolidateAccounts({ dryRun: false });
  });

  it('merges into the oldest account: workspaces, members, purchased credits and history move; re-run is a no-op', async () => {
    const owner = await makeUser('merge');
    const teammate = await makeUser('teammate');
    const survivor = await makeAccount(owner._id, { purchased: 5 });
    const loser = await makeAccount(owner._id, { purchased: 30 });
    const wsA = await makeWorkspace(owner._id, survivor._id);
    const wsB = await makeWorkspace(owner._id, loser._id);
    await addAccountMember(survivor._id, owner._id, 'owner');
    await addAccountMember(loser._id, owner._id, 'owner');
    await addAccountMember(survivor._id, teammate._id, 'viewer');
    await addAccountMember(loser._id, teammate._id, 'admin');
    await CreditTransactionModel.create({ accountId: loser._id, delta: 30, reason: 'PURCHASE', balanceAfter: 30 });
    await BillingEventModel.create({ accountId: loser._id, providerEventId: `evt-merge-${seq}`, type: 'payment.succeeded' });

    const report = await consolidateAccounts({ dryRun: false });
    const group = report.groups.find((g) => g.ownerUserId === String(owner._id))!;
    expect(group.survivorId).toBe(String(survivor._id));
    expect(group.purchasedCreditsMoved).toBe(30);

    // Both workspaces now resolve the same account.
    for (const ws of [wsA, wsB]) {
      // eslint-disable-next-line no-await-in-loop
      const acct = await accountRepository.ensureForWorkspace(String(ws._id));
      expect(String(acct!._id)).toBe(String(survivor._id));
    }

    const s = (await AccountModel.findById(survivor._id).lean())!;
    expect(s.credits!.purchasedBalance).toBe(35);
    const l = (await AccountModel.findById(loser._id).lean())!;
    expect(String(l.mergedIntoAccountId)).toBe(String(survivor._id));
    expect(l.credits!.purchasedBalance).toBe(0);

    // Members unioned, keeping the higher role; loser has none left.
    const teammateRole = await AccountMemberModel.findOne({ accountId: survivor._id, userId: teammate._id }).lean();
    expect(teammateRole!.role).toBe('admin');
    expect(await AccountMemberModel.countDocuments({ accountId: loser._id })).toBe(0);

    // History follows: the loser's ledger + billing events, plus one MERGE row.
    expect(await CreditTransactionModel.countDocuments({ accountId: loser._id })).toBe(0);
    expect(await BillingEventModel.countDocuments({ accountId: loser._id })).toBe(0);
    const merge = await CreditTransactionModel.find({ accountId: survivor._id, reason: 'MERGE' }).lean();
    expect(merge).toHaveLength(1);
    expect(merge[0].delta).toBe(30);

    // Running again changes nothing.
    const again = await consolidateAccounts({ dryRun: false });
    expect(again.groups.find((g) => g.ownerUserId === String(owner._id))).toBeUndefined();
    expect((await AccountModel.findById(survivor._id).lean())!.credits!.purchasedBalance).toBe(35);
    expect(await AccountModel.countDocuments({ ownerUserId: owner._id, mergedIntoAccountId: null })).toBe(1);
  });

  it('keeps the paid account even when it is newer, and puts every workspace on its plan', async () => {
    const owner = await makeUser('paid');
    const free = await makeAccount(owner._id);
    const paid = await makeAccount(owner._id, { plan: 'PRO', subscriptionId: 'sub_paid' });
    const wsFree = await makeWorkspace(owner._id, free._id, 'FREE');

    await consolidateAccounts({ dryRun: false });

    const ws = (await WorkspaceModel.findById(wsFree._id).lean())!;
    expect(String(ws.accountId)).toBe(String(paid._id));
    expect(ws.plan).toBe('PRO');
    expect(String((await AccountModel.findById(free._id).lean())!.mergedIntoAccountId)).toBe(String(paid._id));
  });

  it('sends new and unlinked workspaces to the survivor, not an older merged-away account', async () => {
    const owner = await makeUser('after-merge');
    const older = await makeAccount(owner._id);
    const paid = await makeAccount(owner._id, { plan: 'PRO', subscriptionId: 'sub_after' });
    await consolidateAccounts({ dryRun: false });
    expect(String((await AccountModel.findById(older._id).lean())!.mergedIntoAccountId)).toBe(String(paid._id));

    const found = await accountRepository.findOrCreateForOwner(String(owner._id), 'New team');
    expect(String(found._id)).toBe(String(paid._id));

    const unlinked = await makeWorkspace(owner._id, null);
    const healed = await accountRepository.ensureForWorkspace(String(unlinked._id));
    expect(String(healed!._id)).toBe(String(paid._id));
    expect(await AccountModel.countDocuments({ ownerUserId: owner._id })).toBe(2);
  });

  it('skips an owner with two live subscriptions and leaves them untouched', async () => {
    const owner = await makeUser('twosubs');
    const a = await makeAccount(owner._id, { plan: 'PRO', subscriptionId: 'sub_a' });
    const b = await makeAccount(owner._id, { plan: 'MAX', subscriptionId: 'sub_b' });
    const wsB = await makeWorkspace(owner._id, b._id, 'MAX');

    const report = await consolidateAccounts({ dryRun: false });
    const group = report.groups.find((g) => g.ownerUserId === String(owner._id))!;
    expect(group.skipped).toMatch(/more than one live payment/);
    expect(group.survivorId).toBeNull();

    expect(String((await WorkspaceModel.findById(wsB._id).lean())!.accountId)).toBe(String(b._id));
    expect((await AccountModel.findById(a._id).lean())!.mergedIntoAccountId).toBeNull();
    expect((await AccountModel.findById(b._id).lean())!.mergedIntoAccountId).toBeNull();
  });

  it('keeps a Lifetime account (no subscription) and gives every workspace its plan and badge', async () => {
    const owner = await makeUser('lifetime');
    const older = await makeAccount(owner._id);
    const lifetime = await makeAccount(owner._id, { plan: 'MAX' });
    await AccountModel.updateOne({ _id: lifetime._id }, { $set: { 'billing.subscriptionStatus': 'active', 'billing.lifetime': { purchasedAt: new Date(), paymentId: 'pay_lt' } } });
    const ws = await makeWorkspace(owner._id, older._id, 'FREE');

    await consolidateAccounts({ dryRun: false });

    expect(String((await AccountModel.findById(older._id).lean())!.mergedIntoAccountId)).toBe(String(lifetime._id));
    const moved = (await WorkspaceModel.findById(ws._id).lean())!;
    expect(String(moved.accountId)).toBe(String(lifetime._id));
    expect(moved.plan).toBe('MAX');
    expect(moved.lifetime).toBe(true);
  });

  it('skips an owner who has Lifetime on one account and a live subscription on another', async () => {
    const owner = await makeUser('lifetime-sub');
    const lifetime = await makeAccount(owner._id, { plan: 'MAX' });
    await AccountModel.updateOne({ _id: lifetime._id }, { $set: { 'billing.lifetime': { purchasedAt: new Date(), paymentId: 'pay_lt2' } } });
    const sub = await makeAccount(owner._id, { plan: 'PRO', subscriptionId: 'sub_alongside' });

    const report = await consolidateAccounts({ dryRun: false });
    expect(report.groups.find((g) => g.ownerUserId === String(owner._id))!.skipped).toMatch(/more than one live payment/);
    expect((await AccountModel.findById(sub._id).lean())!.mergedIntoAccountId).toBeNull();
  });

  it('does not count a cancelled subscription as live', async () => {
    const owner = await makeUser('cancelled');
    const live = await makeAccount(owner._id, { plan: 'PRO', subscriptionId: 'sub_live' });
    const dead = await makeAccount(owner._id, { subscriptionId: 'sub_dead', status: 'cancelled' });

    await consolidateAccounts({ dryRun: false });
    expect(String((await AccountModel.findById(dead._id).lean())!.mergedIntoAccountId)).toBe(String(live._id));
  });

  it('finishes a run that crashed after moving the credits, without adding them twice', async () => {
    const owner = await makeUser('resume');
    const survivor = await makeAccount(owner._id);
    const loser = await makeAccount(owner._id, { purchased: 20 });
    // State after a crash between "add credits to survivor" and "empty + tombstone loser".
    await AccountModel.updateOne(
      { _id: survivor._id },
      { $inc: { 'credits.purchasedBalance': 20 }, $addToSet: { mergedFromAccountIds: loser._id } },
    );

    await consolidateAccounts({ dryRun: false });

    expect((await AccountModel.findById(survivor._id).lean())!.credits!.purchasedBalance).toBe(20);
    const l = (await AccountModel.findById(loser._id).lean())!;
    expect(String(l.mergedIntoAccountId)).toBe(String(survivor._id));
    expect(l.credits!.purchasedBalance).toBe(0);
  });

  it('refunds a pre-merge charge to the survivor', async () => {
    const owner = await makeUser('refund');
    const survivor = await makeAccount(owner._id);
    const loser = await makeAccount(owner._id, { purchased: 20 });
    const charge = await creditsService.charge(String(loser._id), 'JD_GENERATION', 1);
    const cost = creditsFor('JD_GENERATION', 1);

    await consolidateAccounts({ dryRun: false });
    expect((await AccountModel.findById(survivor._id).lean())!.credits!.purchasedBalance).toBe(20 - cost);

    await creditsService.refund(charge.txId);
    expect((await AccountModel.findById(survivor._id).lean())!.credits!.purchasedBalance).toBe(20);
    expect((await AccountModel.findById(loser._id).lean())!.credits!.purchasedBalance).toBe(0);
  });
});

describe('billing webhooks for a merged account', () => {
  async function mergedPair(survivorOpts: Parameters<typeof makeAccount>[1] = {}) {
    const owner = await makeUser('hook');
    const survivor = await makeAccount(owner._id, survivorOpts);
    const loser = await makeAccount(owner._id);
    // A FREE survivor is only picked because it is older; a paid one wins regardless.
    await consolidateAccounts({ dryRun: false });
    return { survivor, loser };
  }

  it('credits a late credit-pack payment to the survivor', async () => {
    const { survivor, loser } = await mergedPair();
    await billingService.applyWebhookEvent(
      webhook({ type: 'payment.succeeded', accountId: String(loser._id), creditPack: { packId: 'pack_100', credits: 100 } }),
    );
    expect((await AccountModel.findById(survivor._id).lean())!.credits!.purchasedBalance).toBe(100);
    expect((await AccountModel.findById(loser._id).lean())!.credits!.purchasedBalance).toBe(0);
  });

  it('applies a late Lifetime payment to the survivor', async () => {
    const { survivor, loser } = await mergedPair();
    await billingService.applyWebhookEvent(
      webhook({ type: 'payment.succeeded', accountId: String(loser._id), customerId: 'cus_lt', lifetime: { paymentId: 'pay_late' } }),
    );
    const s = (await AccountModel.findById(survivor._id).lean())!;
    expect(s.plan).toBe('MAX');
    expect(s.billing!.lifetime?.purchasedAt).toBeTruthy();
    expect((await AccountModel.findById(loser._id).lean())!.billing!.lifetime ?? null).toBeNull();
  });

  it('activates a subscription on the survivor when it has none of its own', async () => {
    const { survivor, loser } = await mergedPair();
    await billingService.applyWebhookEvent(
      webhook({ accountId: String(loser._id), plan: 'PRO', status: 'active', subscriptionId: 'sub_late', customerId: 'cus_late' }),
    );
    const s = (await AccountModel.findById(survivor._id).lean())!;
    expect(s.plan).toBe('PRO');
    expect(s.billing!.subscriptionId).toBe('sub_late');
    expect((await AccountModel.findById(loser._id).lean())!.plan).toBe('FREE');
  });

  it("ignores a late event for the duplicate's old subscription when the survivor has its own", async () => {
    const { survivor, loser } = await mergedPair({ plan: 'MAX', subscriptionId: 'sub_survivor' });
    await billingService.applyWebhookEvent(
      webhook({ type: 'subscription.expired', accountId: String(loser._id), status: 'expired', subscriptionId: 'sub_old' }),
    );
    const s = (await AccountModel.findById(survivor._id).lean())!;
    expect(s.plan).toBe('MAX');
    expect(s.billing!.subscriptionId).toBe('sub_survivor');
  });
});
