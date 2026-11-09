import type { BillingSubscriptionStatus } from '../../lib/shared';

/** Statuses after which a subscription can no longer bill or reactivate on its own. */
const DEAD_STATUSES: readonly BillingSubscriptionStatus[] = ['none', 'cancelled', 'expired', 'failed'];

/**
 * True when the account is paying in a way that could still bill or send
 * webhooks: a subscription that exists and isn't dead, or a one-time Lifetime
 * purchase (MAX forever, which may have no subscription at all).
 */
export function hasLiveBilling(account: {
  billing?: {
    subscriptionId?: string | null;
    subscriptionStatus?: string | null;
    lifetime?: { purchasedAt?: Date | null } | null;
  } | null;
}): boolean {
  if (account.billing?.lifetime?.purchasedAt) return true;
  const status = (account.billing?.subscriptionStatus ?? 'none') as BillingSubscriptionStatus;
  return Boolean(account.billing?.subscriptionId) && !DEAD_STATUSES.includes(status);
}
