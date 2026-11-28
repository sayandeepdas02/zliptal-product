/**
 * Every public mailbox, one per reason someone writes to us, so each can be routed and answered by the
 * right person. Keep this the only place an address is spelled out in code; the legal pages (markdown)
 * and `public/.well-known/security.txt` are text files and are listed in docs/mailboxes.md.
 */
export const CONTACT = {
  /** Customers using Zliptal: help, bugs, account access, "I'm stuck". */
  support: 'support@zliptal.com',
  /** Everything else: general questions, feedback, integration requests, partnerships, press. */
  query: 'query@zliptal.com',
  /** Candidates and people interested in working with us. */
  careers: 'careers@zliptal.com',
  /** Privacy rights, data requests, cookies and the Grievance Officer. */
  privacy: 'privacy@zliptal.com',
  /** Vulnerability reports and suspected account compromise. */
  security: 'security@zliptal.com',
  /** Refunds, invoices and charge disputes. */
  billing: 'billing@zliptal.com',
} as const;
