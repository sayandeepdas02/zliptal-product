# Architecture

Zliptal is **one Next.js app** (`web/`, TypeScript) deployed as a Cloudflare Worker, with MongoDB Atlas as the only datastore. The UI and the API share a codebase, a deploy and an origin: there is no separate backend service and no always-on worker.

```
web/
  app/                 UI routes and the API
    api/v1/**/route.ts   REST API (one route file per path; thin: guards + handler)
    api/internal/queue/drain/route.ts   background-job drain (CRON_SECRET only)
    api/health/route.ts  liveness + database check (also served at /health)
  server/              all backend code (never imported by client components)
    api/               route kernel: auth, guards, validation, rate limits, envelope, errors
    controllers/       shape request → service call → response (framework-neutral handlers)
    services/          business logic
    repositories/      persistence
    models/            Mongoose schemas (registered together in models/index.ts)
    integrations/      providers behind interfaces: AI, email, storage, billing, calendar, sourcing
    queue/             Mongo job queue, drain, job handlers
    ratelimit/         MongoDB-backed rate limiter
  lib/shared/          enums, plan features, credits and zod schemas shared with the browser
```

## Request path

```
UI (client component) → TanStack Query → lib/api-client (Bearer Clerk token + X-Workspace-Id, same origin)
  → app/api/v1/.../route.ts = route({ auth, guards, body, … }, controller.method)
      kernel: request id → rate limit → authenticate → workspace/role/plan/subscription guards
              → parse + validate → controller → service → repository → Mongoose → MongoDB
```

Route files contain no logic. The kernel (`web/server/api/route.ts`) replaced the old Express middleware chain and keeps the same response envelope and error codes (`PLAN_UPGRADE_REQUIRED`, `INSUFFICIENT_CREDITS`, `SUBSCRIPTION_REQUIRED`) that the UI depends on. Public pages (job apply, careers, referral links, sitemap) call services directly instead of going over HTTP.

`web/test/fixtures/express-route-manifest.json` records every endpoint of the retired Express API with its guard order; `route-parity.test.ts` keeps the Next routes faithful to it.

## Background jobs (no worker)

Anything slow is enqueued in the `jobs_queue` collection (atomic claim, retry with backoff, dead-letter, idempotency keys), never done in the request:

- **Immediately:** a request that enqueues work schedules one background drain for itself with Next's `after()`, so resume parsing, screening, emails and webhooks start right after the response.
- **Safety net:** the Worker's cron trigger (`web/worker/index.ts`, every 15 minutes) calls `GET /api/internal/queue/drain` to pick up retries, delayed jobs and anything a crashed invocation left behind. The endpoint requires `Authorization: Bearer $CRON_SECRET`.
- **Events:** `EventBus.publish` writes to `events` and notifies in-process subscribers (registered once per instance by `events/bootstrap.ts`).

## Uploads

Request bodies are kept small on purpose (serverless platforms cap them, and the Worker has a CPU budget), so candidates' files go **directly to object storage** (Cloudflare R2 / S3):

1. `POST /api/v1/public/jobs/:ws/:job/uploads/presign` returns presigned PUT URLs (type and size pinned);
2. the browser PUTs each file to storage;
3. `POST …/apply` (JSON) references the uploaded keys; the server checks size and magic bytes from the stored object and moves it out of `pending/`.

Logos, avatars and cover images (≤2MB) and the bulk-import CSV (≤4MB) still use multipart through the API.

## Rate limiting

Fixed-window counters in the `rate_limits` collection (TTL-indexed), per client IP and bucket (general 300/min, ai 20/min, upload 20/min, public apply 10/min, test email 10/hour, auth 30/15 min). A database error fails open.

## Multi-tenancy

`workspaceId` scopes every org-owned record. The kernel verifies authenticated user → workspace membership → role → resource ownership (including per-job restrictions). The frontend never decides authorization.

### Accounts and workspaces

An **Account** is the customer: one per person who signs up (`ownerUserId`, unique among live accounts). It holds the plan, the Dodo subscription, the AI-credit pool, the applicant-screening quota and the daily outreach cap. A **Workspace** is a way to organise hiring inside an account (say, engineering vs GTM). Every workspace has an `accountId`, and everything billing-related resolves through it (`accountRepository.ensureForWorkspace`).

- Creating a workspace joins the creator's account (`findOrCreateForOwner`); only someone who owns no account yet gets a new one. Workspaces never create or refill credits.
- `Workspace.plan` is a read cache of `Account.plan`, refreshed for all of an account's workspaces by the billing webhook. Gate on the account.
- Access stays per workspace (`WorkspaceMember` + role). `AccountMember` records who is in any of the account's workspaces.
- Paying (checkout, credit top-ups, the billing portal) is reserved for the account owner (`'accountOwner'` guard; `WorkspaceDto.isAccountOwner` for the UI). Workspace owners and admins can see billing but not pay.
- **The company's public identity belongs to the account too** (`Account.company`: name, logo, careers URL, `company.service.ts`). Candidates see it on the careers page, job pages and emails; a workspace's own name and logo are internal labels (switcher, invites) and never reach candidates. Only the account owner (the admin) can change it (`'accountOwner'` guard, Settings → Company). One careers URL per account: it lists open roles from every workspace, its content lives on the account's `careersWorkspaceId`, and a changed URL keeps the old one as an alias that redirects.
- Accounts that predate `company` adopt their current public identity on first read (`initializedAt`), then freeze it. A workspace sitting on its own never-used FREE account while its owner has a paying one is folded into the paying account on first resolve (`reconcileDuplicate`); `npm run backfill:company-profiles` does both for every workspace at once.
- Legacy duplicates (one account per workspace, from before this model) are folded in by `npm run consolidate:accounts` and kept as tombstones (`mergedIntoAccountId`), so late webhooks can be redirected to the surviving account.

## Providers

Services depend only on interfaces in `web/server/integrations`. Each factory returns the real adapter when keys are present; mocks are used only in development/test or when `MOCK_EXTERNAL_SERVICES=true`. In production a missing key fails that feature with a clear error instead of silently faking results.
