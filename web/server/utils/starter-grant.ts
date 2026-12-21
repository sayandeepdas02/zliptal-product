/**
 * Helpers for the one-time sourcing starter grant: stop obvious farming without punishing real users.
 */

/** Throwaway-mail domains that never get the grant. Not exhaustive; the account owner can still buy credits. */
const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com', 'guerrillamail.com', 'guerrillamail.net', '10minutemail.com', '10minutemail.net', 'tempmail.com',
  'temp-mail.org', 'throwawaymail.com', 'yopmail.com', 'trashmail.com', 'getnada.com', 'sharklasers.com', 'maildrop.cc',
  'dispostable.com', 'fakeinbox.com', 'mintemail.com', 'mohmal.com', 'emailondeck.com', 'tempail.com', 'spamgourmet.com',
]);

export function isDisposableEmail(email: string): boolean {
  const domain = email.trim().toLowerCase().split('@')[1] ?? '';
  return DISPOSABLE_DOMAINS.has(domain);
}

/**
 * One key per real mailbox: lowercases, drops `+tag`, and for Gmail also dots and the googlemail alias,
 * so `A.B+x@gmail.com` and `ab@googlemail.com` count as the same person.
 */
export function normalizeEmailForGrant(email: string): string {
  const [localRaw, domainRaw = ''] = email.trim().toLowerCase().split('@');
  let domain = domainRaw === 'googlemail.com' ? 'gmail.com' : domainRaw;
  let local = localRaw.split('+')[0];
  if (domain === 'gmail.com') local = local.replace(/\./g, '');
  return `${local}@${domain}`;
}
