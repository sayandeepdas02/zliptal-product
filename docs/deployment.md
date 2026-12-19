# Deployment (Vercel + MongoDB Atlas)

> Moving to Cloudflare Workers? See [deployment-cloudflare.md](deployment-cloudflare.md). This page describes the Vercel setup that is live until the cutover.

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

## Object storage (Cloudflare R2 / S3)
Use **two buckets**: a private one (`STORAGE_BUCKET`) for resumes and candidate files, and an optional public one (`STORAGE_PUBLIC_BUCKET`, served at `STORAGE_PUBLIC_URL`) for logos and careers images. Keeping resumes in a bucket with no public access means candidate data is only reachable through short-lived signed URLs.

Candidates upload files straight to the private bucket. On that bucket configure:
- **CORS** (R2: bucket → Settings → CORS policy):
  ```json
  [{ "AllowedOrigins": ["https://<your-domain>", "https://www.<your-domain>"], "AllowedMethods": ["PUT", "GET", "HEAD"], "AllowedHeaders": ["Content-Type"], "MaxAgeSeconds": 3600 }]
  ```
- **Lifecycle rule** (bucket → Settings → Object lifecycle rules): delete objects with prefix `pending/` after 1 day (uploads that were never submitted).

R2 values: `STORAGE_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com`, `STORAGE_REGION=auto`, and an API token with Object Read & Write on both buckets for `STORAGE_ACCESS_KEY` / `STORAGE_SECRET_KEY`.

## Background jobs
Jobs run right after the request that enqueued them. `web/vercel.json` also defines a Vercel **Schedule** (beta; every 15 minutes on Hobby) that calls `/api/internal/queue/drain` as a safety net for retries and delayed jobs. Set `CRON_SECRET` (any long random string); Vercel sends it as a Bearer token. Schedules run on production deployments only. On Vercel Pro you can change the schedule to every minute.

## Dodo products
Create these in the Dodo dashboard and put each product id in the matching env var:
- Subscriptions: Pro monthly/yearly (`DODO_PRO_PRODUCT_ID`, `DODO_PRO_PRODUCT_ID_ANNUAL`), Max monthly/yearly (`DODO_MAX_PRODUCT_ID`, `DODO_MAX_PRODUCT_ID_ANNUAL`).
- One-time: **Lifetime, $399** (`DODO_LIFETIME_PRODUCT_ID`), and the credit packs (`DODO_CREDITS_250/500/1000_PRODUCT_ID`).

The Dodo webhook must send `payment.succeeded` (Lifetime and credit packs) as well as the `subscription.*` events. To comp or revoke Lifetime by hand: `npm run lifetime -- --workspace <slug> --grant` (or `--revoke`).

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
