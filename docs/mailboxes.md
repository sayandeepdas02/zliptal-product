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

- `abuse@` and `postmaster@`: required or expected by mail providers and anti-abuse reporters. Forward to the founder.
- A mailbox for DMARC reports (for example `dmarc@`), if the DMARC record asks for them.

## Setup: forward every mailbox to one inbox with Cloudflare Email Routing

State checked on 2026-12-21 (public DNS): the `zliptal.com` zone is on Cloudflare (nameservers `anahi`/`merlin.ns.cloudflare.com`), but **mail is currently handled by Namecheap Email Forwarding** (MX `eforward1-5.registrar-servers.com`, SPF `include:spf.efwd.registrar-servers.com`). DMARC is `p=none`. No Resend DKIM record was found at the default `resend._domainkey` selector, so check the Resend domain status before relying on system email.

Cloudflare Email Routing (free) replaces that. Steps:

1. **List what Namecheap forwards today** (Namecheap → Domain List → Manage → Redirect Email) so no alias is dropped in the switch.
2. Cloudflare dashboard → `zliptal.com` → Email → Email Routing → Get started.
3. **Destinations:** add `sayanindiedev@gmail.com`, then click the verification link Cloudflare emails to it. Nothing forwards until it is verified.
4. **Routes** (custom address → destination): `support@`, `query@`, `careers@`, `privacy@`, `security@`, `billing@`, `abuse@`, `postmaster@`, `dmarc@`, plus anything found in step 1. Optionally a catch-all to the same inbox (simple, but it also forwards spam to every made-up address).
5. Accept the DNS change Cloudflare offers: it removes the Namecheap MX and SPF records and adds its own three MX records and an SPF record. There can be **only one SPF record**; if you send from the apex domain with Resend, merge both `include:` entries into that one record (sending from a subdomain such as `send.zliptal.com` avoids the clash).
6. Test: send to each alias from another account and confirm arrival; check the headers for SPF/DKIM pass.
7. Gmail filters: one label per alias (the table above), so nothing is missed.

Email Routing only **receives**. To reply *as* `support@zliptal.com`, add it in Gmail → Settings → Accounts → "Send mail as" and use Resend's SMTP (`smtp.resend.com`, user `resend`, an API key as the password) once the domain is verified in Resend. Keep DMARC at `p=none` until replies and system email both pass, then tighten it.

Risk: changing MX is a live change to how mail arrives. Do it when nobody is waiting on a message, and keep the old Namecheap records written down for rollback.

## Routing

All of these can be aliases that land in one inbox while the team is one person. Give each its own label or filter so
nothing is missed, and reply from the same address people wrote to. Promised response times to keep:

- Privacy Policy: acknowledge Grievance Officer complaints within 24 hours, resolve within 15 days; other privacy requests within 30 days.
- Refund Policy: reply within 5 business days.
- `security.txt` expires on 2027-10-05; renew it before then.
