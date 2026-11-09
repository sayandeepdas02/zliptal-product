import type { WorkspacePlan, BillingStatusDto, BillingSubscriptionStatus, BillingCycle } from '../../lib/shared';
import { PLAN_FEATURES, ACTIVE_BILLING_STATUSES, LIFETIME_OFFER, findCreditPack } from '../../lib/shared';
import { getBillingProvider } from '../integrations';
import type { BillingWebhookEvent } from '../integrations/dodo/types';
import { accountRepository } from '../repositories/account.repository';
import { workspaceRepository } from '../repositories/workspace.repository';
import { userRepository } from '../repositories/user.repository';
import { billingRepository } from '../repositories/billing.repository';
import { creditsService } from './credits.service';
import { jobQueue } from '../queue/job-queue';
import { config } from '../config/env';
import { badRequest, conflict, notFound } from '../utils/errors';
import { logger } from '../utils/logger';
import { hasLiveBilling } from '../utils/billing-status';

/**
 * The account a webhook should apply to. Normally the one in the event's
 * metadata; but if that account was a duplicate folded into its owner's
 * account (consolidate-accounts), the event goes to the survivor:
 *  - a credit-pack or Lifetime payment always follows (the customer paid for it);
 *  - a subscription event follows only if the survivor has no live subscription
 *    of its own, or it is that same subscription. Otherwise a late event for the
 *    duplicate's old subscription (e.g. `expired`) would downgrade the
 *    survivor's real one — so it is recorded and ignored.
 */
async function resolveWebhookAccountId(event: BillingWebhookEvent): Promise<string | null> {
  const accountId = event.accountId!;
  const account = await accountRepository.findById(accountId);
  if (!account?.mergedIntoAccountId) return accountId;

  const survivorId = String(account.mergedIntoAccountId);
  if (event.creditPack || event.lifetime) return survivorId;

  const survivor = await accountRepository.findById(survivorId);
  if (survivor && hasLiveBilling(survivor) && survivor.billing?.subscriptionId !== event.subscriptionId) {
    logger.warn(
      { eventId: event.id, type: event.type, mergedAccountId: accountId, survivorId },
      'billing webhook for a merged account whose survivor has its own subscription — recorded, not applied',
    );
    return null;
  }
  return survivorId;
}

export const billingService = {
  /**
   * Every billing surface is reached through a workspace route (`/workspaces/:id/billing*`)
   * but operates on the workspace's owning Account — the subscription + credit
   * pool are per-account, shared by all of the account's workspaces and members.
   */
  async createCheckout(
    workspaceId: string,
    userId: string,
    plan: WorkspacePlan,
    billingCycle: BillingCycle,
  ): Promise<{ url: string }> {
    const account = await accountRepository.ensureForWorkspace(workspaceId);
    if (!account) throw notFound('Billing account not found for this workspace');
    if (isLifetime(account)) throw conflict('This account already owns Lifetime, which includes everything in Max.');
    const user = await userRepository.findById(userId);
    if (!user) throw notFound('User not found');

    const session = await getBillingProvider().createCheckoutSession({
      accountId: String(account._id),
      plan,
      billingCycle,
      customerEmail: user.email,
      successUrl: `${config.publicAppUrl}/app/pricing?checkout=success`,
      cancelUrl: `${config.publicAppUrl}/app/pricing?checkout=cancel`,
    });
    return { url: session.url };
  },

  /** One-time checkout for the Lifetime plan ($399 once, everything in Max, 10,000 credits). */
  async createLifetimeCheckout(workspaceId: string, userId: string): Promise<{ url: string }> {
    const account = await accountRepository.ensureForWorkspace(workspaceId);
    if (!account) throw notFound('Billing account not found for this workspace');
    if (isLifetime(account)) throw conflict('This account already owns Lifetime.');
    const user = await userRepository.findById(userId);
    if (!user) throw notFound('User not found');

    const session = await getBillingProvider().createLifetimeCheckout({
      accountId: String(account._id),
      customerEmail: user.email,
      successUrl: `${config.publicAppUrl}/app/pricing?checkout=lifetime_success`,
      cancelUrl: `${config.publicAppUrl}/app/pricing?checkout=cancel`,
    });
    return { url: session.url };
  },

  /** One-time checkout to buy an AI-credit top-up pack. */
  async createCreditPackCheckout(
    workspaceId: string,
    userId: string,
    packId: string,
  ): Promise<{ url: string }> {
    const account = await accountRepository.ensureForWorkspace(workspaceId);
    if (!account) throw notFound('Billing account not found for this workspace');
    const user = await userRepository.findById(userId);
    if (!user) throw notFound('User not found');
    const pack = findCreditPack(packId);
    if (!pack) throw badRequest('Unknown credit pack');

    const session = await getBillingProvider().createCreditPackCheckout({
      accountId: String(account._id),
      packId: pack.id,
      credits: pack.credits,
      productId: config.providers.billing.creditPackProductIds[pack.id] ?? '',
      customerEmail: user.email,
      successUrl: `${config.publicAppUrl}/app/pricing?checkout=credits_success`,
      cancelUrl: `${config.publicAppUrl}/app/pricing?checkout=cancel`,
    });
    return { url: session.url };
  },

  /** The account's current credit balance + screening-quota usage. */
  async getCredits(workspaceId: string) {
    const account = await accountRepository.ensureForWorkspace(workspaceId);
    if (!account) throw notFound('Billing account not found for this workspace');
    return creditsService.getBalance(String(account._id));
  },

  /** The account's AI-credit ledger (most recent first). */
  async getCreditHistory(workspaceId: string) {
    const account = await accountRepository.ensureForWorkspace(workspaceId);
    if (!account) throw notFound('Billing account not found for this workspace');
    return creditsService.history(String(account._id));
  },

  async createPortalSession(workspaceId: string): Promise<{ url: string }> {
    const account = await accountRepository.ensureForWorkspace(workspaceId);
    if (!account) throw notFound('Billing account not found for this workspace');
    if (!account.billing?.customerId) {
      throw badRequest('No billing account yet — upgrade to a paid plan first.');
    }

    const session = await getBillingProvider().createPortalSession({
      customerId: account.billing.customerId,
      returnUrl: `${config.publicAppUrl}/app/pricing`,
    });
    return { url: session.url };
  },

  /**
   * Verifies the webhook signature (throws if invalid), then hands off to the
   * async worker. Never mutates the database synchronously here — a slow
   * write must never cause the provider to see a timeout and retry-storm
   * this endpoint.
   */
  async handleWebhook(rawBody: Buffer, headers: Record<string, string | undefined>): Promise<void> {
    let event;
    try {
      event = getBillingProvider().parseWebhookEvent(rawBody, headers);
    } catch {
      throw badRequest('Invalid webhook signature');
    }
    await jobQueue.enqueue('PROCESS_BILLING_WEBHOOK', event, {
      idempotencyKey: `dodo-webhook-${event.id}`,
    });
  },

  /**
   * Applies a verified billing event to the account's plan/subscription/credit
   * state. Called by the PROCESS_BILLING_WEBHOOK worker handler.
   */
  async applyWebhookEvent(event: BillingWebhookEvent): Promise<void> {
    // DB-level idempotency in addition to the job queue's own idempotencyKey —
    // guards against a worker crashing after this write but before the queue
    // job is marked complete (which would otherwise let it replay once).
    if (await billingRepository.eventExists(event.id)) return;

    await billingRepository.recordEvent({
      accountId: event.accountId,
      providerEventId: event.id,
      type: event.type,
      payload: event.raw,
    });

    // Only subscription lifecycle events and a successful payment may change an account. Everything else
    // Dodo can send (payment.failed/processing, refunds, disputes, credit.*, …) is recorded above and ignored:
    // their `status` would otherwise read as a cancelled/failed subscription (downgrading a paying account to
    // FREE) or, for credit-pack payments, grant credits for a payment that did not succeed.
    if (!(event.type.startsWith('subscription.') || event.type === 'payment.succeeded')) {
      logger.info({ eventId: event.id, type: event.type }, 'billing webhook type not handled — recorded only');
      return;
    }

    if (!event.accountId) {
      logger.warn(
        { eventId: event.id, type: event.type },
        'billing webhook has no accountId — recorded, no change applied',
      );
      return;
    }

    const accountId = await resolveWebhookAccountId(event);
    if (!accountId) return;

    // One-time credit-pack purchase — grant credits, no plan/subscription change.
    if (event.creditPack) {
      await creditsService.grantPurchase(
        accountId,
        event.creditPack.credits,
        `dodo-pack-${event.id}`,
        { packId: event.creditPack.packId, eventId: event.id },
      );
      return;
    }

    if (event.lifetime) {
      await applyLifetimePurchase(accountId, event, event.lifetime.paymentId);
      return;
    }

    // A Lifetime account is MAX + active forever. Events about a subscription it had
    // before (its renewal, or its cancellation taking effect) must never change the plan,
    // status or allowance — only note the old subscription's state.
    if (event.subscriptionId || event.status) {
      const existing = await accountRepository.findById(accountId);
      if (existing && isLifetime(existing)) {
        await accountRepository.noteSubscriptionOnLifetime(accountId, {
          subscriptionId: event.subscriptionId ?? existing.billing?.subscriptionId ?? null,
          cancelAtPeriodEnd: event.cancelAtPeriodEnd,
        });
        logger.info({ eventId: event.id, type: event.type }, 'billing webhook on a Lifetime account: plan unchanged');
        return;
      }
    }

    if (event.status && ACTIVE_BILLING_STATUSES.includes(event.status)) {
      // active, plus Dodo's past_due/on_hold dunning grace period — access
      // stays unlocked, so keep (or set) the paid plan. Never downgrade a paid
      // plan on a renewal event that happens to omit plan metadata.
      const account = await accountRepository.findById(accountId);
      const currentPlan = (account?.plan as WorkspacePlan) ?? 'FREE';
      const nextPlan: WorkspacePlan = event.plan ?? (currentPlan !== 'FREE' ? currentPlan : 'PRO');

      await accountRepository.applySubscription(accountId, {
        plan: nextPlan,
        billingCycle: event.billingCycle ?? undefined,
        customerId: event.customerId,
        subscriptionId: event.subscriptionId,
        subscriptionStatus: event.status,
        currentPeriodEnd: event.currentPeriodEnd,
        cancelAtPeriodEnd: event.cancelAtPeriodEnd,
      });
      await workspaceRepository.setPlanForAccount(accountId, nextPlan);
      // Refill the monthly allowance only when something entitles a refill: a new
      // billing period (renewal), a plan change, or (re)activation. A routine
      // same-period event (payment update, past_due/on_hold dunning) must not
      // top the allowance back up. Idempotent per event.
      const prevPeriodEnd = account?.billing?.currentPeriodEnd ? new Date(account.billing.currentPeriodEnd) : null;
      const prevStatus = account?.billing?.subscriptionStatus as BillingSubscriptionStatus | undefined;
      const isNewPeriod =
        !prevPeriodEnd || (event.currentPeriodEnd != null && new Date(event.currentPeriodEnd).getTime() > prevPeriodEnd.getTime());
      const wasActive = prevStatus != null && ACTIVE_BILLING_STATUSES.includes(prevStatus);
      if (isNewPeriod || !wasActive || nextPlan !== currentPlan) {
        const cycle = event.billingCycle ?? ((account?.billing?.billingCycle as BillingCycle | undefined) ?? null);
        await creditsService.grantPlanAllowance(accountId, nextPlan, event.currentPeriodEnd, `dodo-grant-${event.id}`, cycle);
      }
      return;
    }

    if (
      event.status === 'pending' ||
      event.status === 'paused' ||
      event.status === 'cancelled' ||
      event.status === 'expired' ||
      event.status === 'failed'
    ) {
      await accountRepository.applySubscription(accountId, {
        plan: 'FREE',
        customerId: event.customerId,
        subscriptionId: event.subscriptionId,
        subscriptionStatus: event.status,
        currentPeriodEnd: event.currentPeriodEnd,
        cancelAtPeriodEnd: event.cancelAtPeriodEnd,
      });
      await workspaceRepository.setPlanForAccount(accountId, 'FREE');
      // Drop the monthly allowance to the free tier (0). Purchased top-ups are
      // untouched — they never expire.
      await creditsService.grantPlanAllowance(accountId, 'FREE', event.currentPeriodEnd, `dodo-grant-${event.id}`);
      return;
    }

    logger.info(
      { eventId: event.id, type: event.type, status: event.status },
      'billing webhook recorded, no plan change needed',
    );
  },

  async getStatus(workspaceId: string): Promise<BillingStatusDto> {
    const account = await accountRepository.ensureForWorkspace(workspaceId);
    if (!account) throw notFound('Billing account not found for this workspace');

    const plan = (account.plan as WorkspacePlan) ?? 'FREE';
    const enabledFeatures = PLAN_FEATURES[plan].filter((flag) => config.features[flag]);
    const credits = await creditsService.getBalance(String(account._id));

    return {
      plan,
      subscriptionStatus: (account.billing?.subscriptionStatus as BillingSubscriptionStatus) ?? 'none',
      billingCycle: (account.billing?.billingCycle as BillingCycle | undefined) ?? null,
      currentPeriodEnd: account.billing?.currentPeriodEnd
        ? account.billing.currentPeriodEnd.toISOString()
        : null,
      hasBillingAccount: Boolean(account.billing?.customerId),
      enabledFeatures,
      credits,
      lifetime: isLifetime(account),
    };
  },
};

type AccountLike = { billing?: { lifetime?: { purchasedAt?: Date | null } | null } | null };

/** Whether the account owns the one-time Lifetime plan. */
export function isLifetime(account: AccountLike | null | undefined): boolean {
  return Boolean(account?.billing?.lifetime?.purchasedAt);
}

/**
 * Apply a successful Lifetime payment: MAX + active forever, 10,000 never-expiring credits,
 * no monthly allowance (the screening quota still resets monthly), and stop any subscription
 * the account had from renewing. Idempotent: the event id is already deduped upstream and
 * the credit grant has its own ledger key.
 */
async function applyLifetimePurchase(accountId: string, event: BillingWebhookEvent, paymentId: string | null): Promise<void> {
  const before = await accountRepository.findById(accountId);
  if (!before) {
    logger.warn({ eventId: event.id, accountId }, 'lifetime purchase for unknown account');
    return;
  }
  const oldSubscriptionId = before.billing?.subscriptionId ?? null;
  const hadLiveSubscription =
    Boolean(oldSubscriptionId) &&
    !String(oldSubscriptionId).startsWith('comp_') &&
    ACTIVE_BILLING_STATUSES.includes((before.billing?.subscriptionStatus as BillingSubscriptionStatus) ?? 'none') &&
    !before.billing?.cancelAtPeriodEnd;

  await accountRepository.applyLifetime(accountId, { paymentId, customerId: event.customerId });
  await workspaceRepository.setPlanForAccount(accountId, LIFETIME_OFFER.plan, { lifetime: true });
  await creditsService.grantPurchase(accountId, LIFETIME_OFFER.credits, `dodo-lifetime-${event.id}`, {
    lifetime: true,
    paymentId,
    eventId: event.id,
  });
  await creditsService.setLifetimeAllowance(accountId);

  if (hadLiveSubscription && oldSubscriptionId) {
    try {
      await getBillingProvider().cancelSubscriptionAtPeriodEnd(oldSubscriptionId);
      await accountRepository.noteSubscriptionOnLifetime(accountId, { subscriptionId: oldSubscriptionId, cancelAtPeriodEnd: true });
    } catch (err) {
      // Never fail the purchase over this; the owner can still cancel in the billing portal.
      logger.error({ err, accountId, subscriptionId: oldSubscriptionId }, 'lifetime: could not stop the old subscription from renewing');
    }
  }
  logger.info({ eventId: event.id, accountId }, 'lifetime plan applied');
}
