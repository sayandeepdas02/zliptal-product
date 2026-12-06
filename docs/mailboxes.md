# Mailboxes

Every address people can write to, why it exists, and where it appears. Code reads them from
[`web/lib/contact.ts`](../web/lib/contact.ts); the legal pages and `security.txt` are text files and are edited by hand.

| Mailbox | Who writes | Appears in |
| --- | --- | --- |
| `support@zliptal.com` | Customers who need help, report a bug or can't get in | Dashboard Help menu, Knowledge Base ("Still stuck?"), Terms (closing an account), home FAQ, llms.txt, structured data |
| `query@zliptal.com` | Everyone else: general questions, feedback, integration requests, partnerships, press | Footer "Contact", Integrations page, Terms ("Questions about these Terms"), llms.txt, structured data |
| `careers@zliptal.com` | Candidates and people interested in working with us | Careers page |
| `privacy@zliptal.com` | Privacy rights, data requests, cookie questions, the Grievance Officer | Privacy Policy, Cookie Policy |
| `security@zliptal.com` | Vulnerability reports, suspected account compromise | `/.well-known/security.txt`, Terms (account access) |
| `billing@zliptal.com` | Refund requests, invoices, charge disputes | Refund Policy |
| `noreply@zliptal.com` | Nobody (outgoing only) | `EMAIL_FROM` for system email |

## Also set up (not shown on the site)

- `abuse@` and `postmaster@`: required or expected by mail providers and anti-abuse reporters. Forward to the team's admin inbox.
- A mailbox for DMARC reports (for example `dmarc@`), if the DMARC record asks for them.

## Routing

All of these can be aliases that land in one inbox while the team is one person. Give each its own label or filter so
nothing is missed, and reply from the same address people wrote to. Promised response times to keep:

- Privacy Policy: acknowledge Grievance Officer complaints within 24 hours, resolve within 15 days; other privacy requests within 30 days.
- Refund Policy: reply within 5 business days.
- `security.txt` expires on 2027-10-05; renew it before then.
