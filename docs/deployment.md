# Deployment (Cloudflare Workers + MongoDB Atlas)

The app runs as one Worker (vinext build of the Next.js app, `web/worker/index.ts`) with static files served from the Worker's assets. MongoDB Atlas is still the database. 

## How the pieces fit
| Thing | Where it lives |
|---|---|
| Names of every variable and which are secret | `web/cloudflare.env.ts` (single source of truth) |
| Worker config (bindings, cron, placement) | `web/cloudflare.config.ts` |
| Deploy + checks | `web/scripts/cf-deploy.ts` (`npm run cf:deploy`, `npm run cf:check`) |
| CI deploys | `.github/workflows/deploy-cloudflare.yml` (manual: Actions → Run workflow) |
| Build guard on every non-draft PR | the Cloudflare build step of the `verify` job in `.github/workflows/ci.yml` |
| Actions minutes | docs-only changes and drafts run nothing; a squash-merged PR is not re-run on main; a newer push cancels the older run; one install per run. Set Billing > Budgets and alerts > Actions to $0 and keep a valid payment method (a failed payment blocks every run). |

`npm run cf:check` fails when `server/config/env.ts`, `cloudflare.env.ts` and the deploy workflow disagree, so a new env var cannot silently be undefined in production.

## Database connections
Workers cannot reuse a connection across requests, so each request opens its own (`web/server/db/scope.ts`; models resolve to it through `web/server/db/model.ts`). It turns on automatically on Workers; set `DB_MODE=shared` or `per-request` to force a mode. A connection costs 80–600 ms on a cold request, so **place the Worker next to Atlas**: set `CF_PLACEMENT_REGION` to the cluster's cloud region (`aws:ap-south-1`, `gcp:us-central1`, ...). Production deploys refuse to run without it.

## One-time setup

### 1. Cloudflare API token
Cloudflare dashboard → My Profile → API Tokens → Create Token, with **Account → Workers Scripts: Edit**, **Workers Tail: Read**, and **Account Settings: Read**. Add **Zone → Workers Routes: Edit** and **DNS: Edit** for your domain at cutover. Scope it to this account only.

### 2. GitHub Environments
Repo → Settings → Environments: create `cf-staging` and `cf-production` (prefixed so they stay distinct from any other GitHub environments). (Required reviewers on `cf-production` would add an approval step, but GitHub only offers it on public repos or paid plans; until then the manual trigger is the only gate, and the script's production guards still apply.) In each environment add:

- **Secret** `CLOUDFLARE_API_TOKEN`
- **Variable** `CLOUDFLARE_ACCOUNT_ID`, `CF_BASE_URL` (the deployed origin the smoke test checks), `CF_WORKER_NAME` (`zliptal-web` for production, `zliptal-web-staging` for staging), `CF_PLACEMENT_REGION`
- **Secrets**: every name in `REQUIRED_SECRETS` (`MONGODB_URI`, `CRON_SECRET`, `CAREERS_PREVIEW_SECRET`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SECRET`, `AI_API_KEY`, `RESEND_API_KEY`, `DODO_API_KEY`, `DODO_WEBHOOK_SECRET`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`), plus the optional ones you use (`INBOUND_EMAIL_SECRET`, `MONID_API_KEY`, `GOOGLE_CLIENT_SECRET`)
- **Variables**: `PUBLIC_APP_URL`, `DEPLOY_ENV`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, and whichever optional settings you use (storage endpoint/buckets, Dodo product ids, `EMAIL_FROM`, PostHog/Sentry, `NEXT_PUBLIC_*`, feature flags). Names are listed in `cloudflare.env.ts`; anything unset falls back to the default in `server/config/env.ts`.

Use **separate** values for staging: its own Atlas database, Clerk development instance, Dodo test mode, and `DEPLOY_ENV=staging` (so robots.txt blocks crawlers). `NEXT_PUBLIC_*` values are baked into the browser bundle at build time, so changing one needs a redeploy.

**Upload from a dotenv file instead of the web UI.** Put every value in one file outside the repo (`NAME=value` per line, same names as `cloudflare.env.ts`, plus `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`), then:
```bash
cd web && npm run cf:env-sync -- --target staging --env-file ~/secrets/staging.env --dry-run   # names only
cd web && npm run cf:env-sync -- --target staging --env-file ~/secrets/staging.env
```
Secrets and variables are split automatically; values are sent to `gh` over stdin and never printed.

### 3. Deploy
Actions → Deploy to Cloudflare → Run workflow → choose `staging` (or `production`). It checks the contract, builds, uploads secrets with the new version, deploys, then runs `web/scripts/smoke-prod.sh`.

Locally (needs `npx cf auth login`; keep the dotenv file out of git, `web/.dev.vars*` is ignored):
```bash
cd web && npm run cf:deploy -- --target staging --env-file .dev.vars.staging
```
The secrets file the Cloudflare CLI needs is created in a private temp directory and removed afterwards.

## Production guards
`cf:deploy --target production` refuses to continue unless: `DEPLOY_ENV=production`, `PUBLIC_APP_URL` is an https domain (not localhost or workers.dev), Clerk keys are live, mock services and test tokens are off, Dodo is `live_mode`, and `CF_PLACEMENT_REGION` is set.

## Rotating a secret
Change it in the GitHub Environment and run the deploy workflow again (every deploy re-uploads all declared secrets). `CRON_SECRET` is also used by the Worker's own cron, so it rotates in the same deploy.

## Background jobs
The Worker's `scheduled()` handler (every 15 minutes, `web/worker/index.ts`) calls `/api/internal/queue/drain` with `CRON_SECRET`. 

## Rollback
Fastest: redeploy the last good commit from the Actions tab (Run workflow on that ref). You can also list versions with `npx cf workers deployments list` and shift traffic with `npx cf workers deployments create` (run `--help` on each first).

## MongoDB Atlas
- Network Access must allow the Worker's outbound traffic. Workers have no fixed egress IPs, so use `0.0.0.0/0` with a strong database password and a dedicated database user.
- Run `npm run db:indexes` once against the production URI after each deploy that adds an index: `autoIndex` is off in production and in per-request connections.
- Prefer the plain host-list connection string (`mongodb://host1:27017,host2:27017,...`) over `mongodb+srv://`: the SRV form adds DNS lookups to every request's fresh connection.

## Object storage (Cloudflare R2 / S3)
Use **two buckets**: a private one (`STORAGE_BUCKET`) for resumes and candidate files, and an optional public one (`STORAGE_PUBLIC_BUCKET`, served at `STORAGE_PUBLIC_URL`) for logos and careers images. Keeping resumes in a bucket with no public access means candidate data is only reachable through short-lived signed URLs.

Candidates upload files straight to the private bucket. On that bucket configure:
- **CORS** (R2: bucket → Settings → CORS policy):
  ```json
  [{ "AllowedOrigins": ["https://<your-domain>", "https://www.<your-domain>"], "AllowedMethods": ["PUT", "GET", "HEAD"], "AllowedHeaders": ["Content-Type"], "MaxAgeSeconds": 3600 }]
  ```
- **Lifecycle rule** (bucket → Settings → Object lifecycle rules): delete objects with prefix `pending/` after 1 day (uploads that were never submitted).

R2 values: `STORAGE_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com`, `STORAGE_REGION=auto`, and an API token with Object Read & Write on both buckets for `STORAGE_ACCESS_KEY` / `STORAGE_SECRET_KEY`.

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

## Custom domain
Add the domain to Cloudflare as a zone (nameservers at your registrar), copy any existing DNS records into it **before** switching nameservers (email MX/SPF/DKIM, and Clerk's DNS-only CNAMEs: `clerk`, `accounts`, `clkmail`, `clk._domainkey`, `clk2._domainkey`), then set `CF_DOMAINS` (comma-separated) and deploy: the Worker attaches the hostnames itself. Webhook URLs do not change when the domain stays the same.

## Stale secrets
`cf deploy` never removes a secret it does not declare, so `cf:deploy` deletes any Worker secret that is not in the current deploy. A forgotten test value (for example `MOCK_EXTERNAL_SERVICES=true`) therefore cannot survive into production.
