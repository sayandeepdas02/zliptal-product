# Deployment (Vercel + MongoDB Atlas)

Everything runs on one Vercel project (Root Directory `web`). MongoDB Atlas is the database; Cloudflare R2 (or S3) holds files; Clerk, Dodo Payments, Resend, OpenRouter and Monid are external services.

## Vercel project settings
- Root Directory: `web`. Framework preset: Next.js. **Fluid compute must be on** (Settings → Functions); on Hobby it allows functions up to 300 seconds, which sourcing search, AI calls and the queue drain rely on.
- Domains: your production domain (and `www`); make one the primary and redirect the other.
- Region: pick the Vercel function region closest to your Atlas cluster.

## Environment variables (Production and Preview)
See [`.env.production.example`](../.env.production.example). Server-only variables live in Vercel; only `NEXT_PUBLIC_*` values reach the browser. `NEXT_PUBLIC_API_URL` is no longer used (the API is same-origin).

## MongoDB Atlas
- Network Access must allow Vercel (Vercel's Atlas integration, or `0.0.0.0/0` with a strong password).
- Run `npm run db:indexes` once against the production URI after each deploy that adds an index: `autoIndex` is off in production.

## Object storage (R2 / S3)
Candidates upload files straight to the bucket. Configure:
- **CORS** on the bucket: allow `PUT` (and `GET`/`HEAD`) from `https://<your-domain>` and `https://www.<your-domain>`, header `Content-Type`.
- **Lifecycle rule:** delete objects under the `pending/` prefix after 1 day (uploads that were never submitted).

## Background jobs
Jobs run right after the request that enqueued them. `web/vercel.json` also defines a Vercel **Schedule** (beta; every 15 minutes on Hobby) that calls `/api/internal/queue/drain` as a safety net for retries and delayed jobs. Set `CRON_SECRET` (any long random string); Vercel sends it as a Bearer token. Schedules run on production deployments only. On Vercel Pro you can change the schedule to every minute.

## Provider webhooks (point these at your domain)
| Provider | URL |
|---|---|
| Clerk | `https://<domain>/api/v1/webhooks/clerk` (events: user.created, user.updated, organization.created, organizationMembership.created/updated/deleted) |
| Dodo Payments | `https://<domain>/api/v1/webhooks/dodo` |
| Resend (delivery events) | `https://<domain>/api/v1/webhooks/sourcing-email/<INBOUND_EMAIL_SECRET>` |
| Inbound email | `https://<domain>/api/v1/webhooks/inbound-email/<INBOUND_EMAIL_SECRET>` |
| Google OAuth redirect URI | `https://<domain>/api/v1/integrations/google-calendar/callback` (also `GOOGLE_CALENDAR_REDIRECT_URI`) |

## Post-deploy checks
```bash
BASE=https://<domain> ./web/scripts/smoke-prod.sh
```
Then, in a browser: sign up, create a job, publish it, apply with a resume from a private window, and confirm the candidate appears with a screening score.

## Rollback
Revert the deploy in Vercel. There is no second service to keep in sync.
