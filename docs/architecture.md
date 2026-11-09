# Architecture

Zliptal is **one Next.js app** (`web/`, TypeScript) deployed on Vercel, with MongoDB Atlas as the only datastore. The UI and the API share a codebase, a deploy and an origin: there is no separate backend service and no always-on worker.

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
- **Safety net:** a Vercel Schedule (`web/vercel.json`, every 15 minutes) calls `GET /api/internal/queue/drain` to pick up retries, delayed jobs and anything a crashed invocation left behind. The endpoint requires `Authorization: Bearer $CRON_SECRET`.
- **Events:** `EventBus.publish` writes to `events` and notifies in-process subscribers (registered once per instance by `events/bootstrap.ts`).

## Uploads

Vercel caps request bodies at 4.5MB, so candidates' files go **directly to object storage** (Cloudflare R2 / S3):

1. `POST /api/v1/public/jobs/:ws/:job/uploads/presign` returns presigned PUT URLs (type and size pinned);
2. the browser PUTs each file to storage;
3. `POST …/apply` (JSON) references the uploaded keys; the server checks size and magic bytes from the stored object and moves it out of `pending/`.

Logos, avatars and cover images (≤2MB) and the bulk-import CSV (≤4MB) still use multipart through the API.

## Rate limiting

Fixed-window counters in the `rate_limits` collection (TTL-indexed), per client IP and bucket (general 300/min, ai 20/min, upload 20/min, public apply 10/min, test email 10/hour, auth 30/15 min). A database error fails open.

## Multi-tenancy

`workspaceId` scopes every org-owned record. The kernel verifies authenticated user → workspace membership → role → resource ownership (including per-job restrictions). The frontend never decides authorization.

## Providers

Services depend only on interfaces in `web/server/integrations`. Each factory returns the real adapter when keys are present; mocks are used only in development/test or when `MOCK_EXTERNAL_SERVICES=true`. In production a missing key fails that feature with a clear error instead of silently faking results.
