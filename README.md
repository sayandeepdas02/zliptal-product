# Zliptal — a simple, AI-native ATS

Zliptal is a deliberately simple applicant tracking system for startups, founders, and recruiters. The surface is calm and minimal; underneath is a robust, event-driven architecture with AI screening, MCQ assessments, and a durable hiring-workflow engine.

The core object is the **Application** — a candidate can apply to many jobs.

```
Workspace → Job → Application → Candidate → Screening → Assessment → Interview → Hire
```

## What works today

- **Auth & workspaces** — signup/login, onboarding, multi-tenant workspaces, roles (owner/admin/recruiter/viewer)
- **Jobs** — multi-step creation, **AI job-description generation**, publish, stable public slugs
- **Application forms** — toggleable default fields + custom questions
- **Public application** — no candidate account, mobile-first, resume upload
- **Async pipeline** — resume parsing → structured profile → **transparent AI screening** (deterministic sub-scores + AI reasoning) with an explanation
- **Candidates** — table + kanban board, profile with score/timeline, one stage-transition service
- **Assessments** — question bank (seeded), MCQ builder, secure candidate links, server-authoritative timer, server-side scoring, email invites
- **Coding assessments** — Judge0-backed: coding-question editor (languages, visible/hidden test cases, limits), in-browser code runner, async test-case grading with per-case results, wired into the workflow engine (behind `FEATURE_CODING_ASSESSMENT`)
- **AI voice interviews** — Bolna-backed: per-job AI interviewer config (objective + ordered questions + duration + tone), link-based browser voice interview, transcript capture + AI evaluation, wired into the workflow engine with an `interview_score` condition (behind `FEATURE_AI_INTERVIEW`)
- **Workflow engine** — per-job, durable & resumable: AI screen → condition → send assessment → coding test → AI interview → wait → move stage → email
- **Analytics** — funnel, location/salary distribution, sources, time-to-hire
- **Careers page** — a public, per-company page at `/{slug}/careers` (unique claimable URL) with toggleable About/Links/Team sections and an auto-updating open-roles list you can also embed on your own site

Both external features run on realistic mocks with zero keys; set provider keys to go live. The Bolna browser voice SDK (`@bolna/web-call`) is beta/request-access — the candidate page has a documented seam for it.

## Architecture

One Next.js app (App Router, TypeScript) serves the UI **and** the API. MongoDB Atlas is the only datastore.

```
web/
  app/api/v1/**/route.ts   REST API (thin route files: guards + handler)
  server/                  services, repositories, models, integrations, queue, route kernel
  lib/shared/              enums, plan features and zod schemas shared with the browser
  test/                    Vitest (unit + integration against the route handlers)
```

- **Database:** MongoDB + Mongoose
- **Background jobs:** MongoDB-backed `jobs_queue` (atomic claim, retry/backoff, dead-letter) drained right after requests via Next's `after()`, with the Worker's 15-minute cron as a safety net. No worker process, no Redis.
- **Rate limits:** MongoDB counters with a TTL index
- **Files:** Cloudflare R2 / S3, uploaded directly from the browser with presigned URLs
- **Providers behind interfaces** (real adapter when keys are present, mock only in dev/test): AI (OpenRouter/Anthropic/OpenAI), email (Resend), storage (S3/R2), billing (Dodo), calendar (Google), sourcing (Monid)
- Layers: `route.ts → controllers → services → repositories → Mongoose`

See [`docs/architecture.md`](docs/architecture.md), [`docs/deployment.md`](docs/deployment.md) and the rest of `docs/`.

## Prerequisites

- Node.js ≥ 20
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas URI
- No external API keys are needed locally (mock providers activate automatically)

## Quick start

```bash
npm install
cp .env.example .env        # defaults work out of the box for local dev
npm run db:seed             # optional demo data
npm run dev                 # http://localhost:3000 (UI and API)
```

With `AUTH_ALLOW_TEST_TOKENS=true` the API accepts signed dev tokens from `POST /api/v1/auth/test-token`. They are never accepted in production.

## Environment

All variables are documented in [`.env.example`](.env.example) (production: [`.env.production.example`](.env.production.example)). Next.js loads the root `.env` for you.

| Group | Keys | Notes |
|---|---|---|
| Core | `MONGODB_URI`, `PUBLIC_APP_URL`, `APP_NAME` | |
| Auth | `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SECRET`, `NEXT_PUBLIC_CLERK_*`, `AUTH_ALLOW_TEST_TOKENS` | dev token path is off in production |
| Providers | `AI_PROVIDER`/`AI_API_KEY`, `RESEND_API_KEY`, `STORAGE_*`, `DODO_*`, `MONID_API_KEY`, `GOOGLE_*` | blank → mock in dev; required in production |
| Jobs | `CRON_SECRET` | protects `/api/internal/queue/drain` |
| Flags | `FEATURE_*`, `MOCK_EXTERNAL_SERVICES` | |

## Scripts

```bash
npm run dev            # next dev
npm run build          # next build
npm run typecheck
npm run test           # Vitest (needs a local MongoDB)
npm run db:indexes     # build all indexes (production has autoIndex off)
npm run db:seed        # seed dev data
```

## Testing

- **Unit + integration** (`web/test`): scoring, credits, providers, and the full auth → workspace → job → public application → candidate flows against a real local MongoDB (`zliptal_test`) with mock providers, calling the real route handlers. `route-parity.test.ts` checks all 150 endpoints of the retired Express API still exist with the same guards.
- **Smoke:** `npm run smoke:local --workspace @zliptal/web` (against a running dev server) and `web/scripts/smoke-prod.sh` (after a deploy).

## Deployment

Everything runs on a **Cloudflare Worker** (built from `web`) with **MongoDB Atlas**, **Cloudflare R2/S3**, **Clerk**, **Dodo Payments**, **Resend** and **OpenRouter**. There is no separate backend or worker. Step-by-step setup, webhook URLs and the post-deploy checklist are in [`docs/deployment.md`](docs/deployment.md).

## License

Proprietary software. Copyright (c) 2026 Zliptal. All rights reserved. See [LICENSE](LICENSE).

## Author

Built and maintained by **Sayandeep Das**.

- X: [@deepmaxxing](https://x.com/deepmaxxing)
- LinkedIn: [sayandeep02](https://www.linkedin.com/in/sayandeep02/)
- Portfolio: [deepmaxxing.fun](https://www.deepmaxxing.fun/)
