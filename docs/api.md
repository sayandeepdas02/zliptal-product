# API

Base URL: `/api/v1` (same origin as the web app). All responses use one envelope:

```json
{ "success": true, "data": {} }
{ "success": false, "error": { "code": "JOB_NOT_FOUND", "message": "Job not found" } }
```

Authenticated requests send `Authorization: Bearer <token>` and, for workspace-scoped routes, `X-Workspace-Id: <id>`. Validation is Zod on body/query/params.

## API keys, CLI login and agents
Non-browser clients (the `@zliptal/cli`, the MCP server, scripts) authenticate with an API key instead of a Clerk session:
`Authorization: Bearer zlp_live_…`. A key is **pinned to one workspace** (no `X-Workspace-Id` needed; a different one is a 403), **acts as the
user who created it**, and holds **scopes**: `read`, `sourcing:use` (spends credits), `pipeline:write`, `outreach:send` (sends email).
Only the SHA-256 of the token is stored; the token is shown once.

**Closed by default.** A route is reachable with a key only if it declares `apiKey: '<scope>'` in `route({…})`. Every other route answers
`403 API_KEY_NOT_ALLOWED`, including keys, members, billing, workspaces and privacy tools. The reviewed list is
`web/test/fixtures/api-key-routes.json`; `api-key-routes.test.ts` fails when it drifts. Keys are rate limited per key
(`API_KEY_RATE_LIMIT_PER_MIN`, default 120) on top of the per-IP limit.

- `GET/POST /api-keys` · `DELETE /api-keys/:keyId` — manage keys (browser session only; a key cannot mint keys). Settings → Developers is the UI.
- `POST /oauth/device/code` (public) → `{ deviceCode, userCode, verificationUri… }` · `POST /oauth/token` (public, poll with `deviceCode`) —
  the CLI login (RFC 8628 style). While waiting: `400` with `error.details.error` of `authorization_pending` or `slow_down`; then `access_denied`,
  `expired_token`, `invalid_grant`, or `200` with `{ token, scopes, workspaceId }` (handed over exactly once, the token is never stored).
- `GET /oauth/device/lookup?userCode=` · `POST /oauth/device/approve` · `POST /oauth/device/deny` — the browser side (`/app/connect`); approving
  chooses the workspace and scopes (never more than the client asked for) and an optional daily credit limit.
- `GET /usage` — balance, plan, and for a key its scopes and spend today. Free.
- `POST /sourcing/estimate` — free; worst-case credits for the next page, balance, and whether the account can run it.

**Hosted MCP server** — `POST /api/v1/mcp` (streamable HTTP, stateless JSON-RPC; no sessions, no streaming). Authenticate with an API key that has
`read`: `Authorization: Bearer zlp_live_…`. Browser sessions are refused. 18 tools (`zliptal_status`, `zliptal_estimate_cost`, `zliptal_search_talent`, …;
list them with `tools/list`). Each tool calls the existing route it names, in-process and with the caller's own credentials, so scopes, plan and credit
guards, rate limits and the spend ceiling are exactly the REST ones and the allowlist stays the single source of truth. Spending tools **require**
`max_credits`; the tool descriptions tell the agent to estimate and ask first. There is no send-campaign tool: an agent can draft and send a test, a person
sends. Connect Claude Code with
`claude mcp add --transport http zliptal https://zliptal.com/api/v1/mcp --header "Authorization: Bearer $ZLIPTAL_API_KEY"`.
Code: `web/server/mcp/` (tools, protocol, in-process caller), `web/server/controllers/mcp.controller.ts`. Tests: `test/integration/mcp.test.ts`.

**Spend safety on sourcing calls** (`search`, `…/more`, `…/criteria`, `…/enrich`, `…/compensation/unlock`):
`X-Max-Credits: <n>` refuses (`403 SPEND_LIMIT_EXCEEDED`, nothing charged) when the worst case is higher; a key's `dailyCreditLimit` does the same;
`Idempotency-Key: <string>` on `POST /sourcing/search` makes a retry return the first search without charging again.
Search responses include `creditsCharged`.

**Starter grant.** With `SOURCING_STARTER_GRANT_CREDITS` > 0 (default 0 = off), the first approved CLI/MCP login on an account that is not on a
paid plan adds that many credits once (never for throwaway-mail domains, never twice for the same mailbox, Gmail dots/`+tags` normalised). Such an
account may use the sourcing routes while it holds purchased/granted credits (`sourcingAccess` guard); email campaigns stay on the paid plan.

## Auth
- `GET /auth/me` — session (user + workspaces + needsOnboarding)
- `PATCH /auth/profile`
- `POST /auth/test-token` — dev only; issues a signed token for `{ email, name? }`

## Workspaces
- `POST /workspaces`, `GET /workspaces`, `POST /workspaces/onboarding`
- `GET/PATCH /workspaces/:id` · `GET/POST /workspaces/:id/members` · `PATCH/DELETE /workspaces/:id/members/:memberId`

## Jobs
- `GET /jobs` · `POST /jobs` · `GET/PATCH /jobs/:jobId`
- `POST /jobs/:jobId/publish` · `POST /jobs/:jobId/status`
- `POST /jobs/generate-description` — AI JD generation
- `GET/PATCH /jobs/:jobId/form` · `GET/PUT /jobs/:jobId/workflow`

## Candidates & applications
- `GET /candidates` (filter/search/paginate) · `GET /candidates/:id` · `GET /candidates/:id/resume-url`
- `GET /applications/:id` · `GET /applications/:id/timeline` · `GET /applications/:id/workflow-run`
- `POST /applications/:id/stage|shortlist|hire|reject|rescreen`
- `POST /applications/:id/assessments` (send) · `GET /applications/:id/assessments`

## Interviews, scorecards & feedback
- `GET/POST /scorecards` · `PATCH/DELETE /scorecards/:scorecardId` — reusable rating templates (recruiter+ to write)
- `GET/POST /applications/:applicationId/interviews` — list / schedule (recruiter+; interviewers must be workspace members with access to the job)
- `PATCH /interviews/:interviewId` — edit, reschedule, `status: COMPLETED|CANCELLED` (recruiter+)
- `POST /interviews/:interviewId/feedback` — an assigned interviewer submits or edits their scorecard (any role; assignment enforced in the service)
- `GET /applications/:applicationId/feedback` — feedback + summary (recruiter+ see all; viewers see only their own)
- `GET /interviews/mine` — interviews the caller is on, with `feedbackDue`

## Question bank & assessments
- `GET/POST /questions` · `GET /questions/categories` · `GET/PATCH/DELETE /questions/:id`
- `GET/POST /assessments` · `GET/PATCH /assessments/:id`

## Analytics
- `GET /analytics`

## Careers page
- `GET /careers` (config) · `PUT /careers` (sections + publish) · `POST /careers/slug` (claim URL) · `GET /careers/slug-available?slug=`

## Public (no auth, token/slug gated)
- `GET /public/jobs/:workspaceSlug/:jobSlug` · `POST /public/jobs/:workspaceSlug/:jobSlug/uploads/presign` (presigned upload URLs) · `POST /public/jobs/:workspaceSlug/:jobSlug/apply` (JSON, references the uploaded keys)
- `GET /public/careers/:slug` (careers page) · `GET /public/careers/:slug/jobs` (embed)
- `GET /public/assessments/:token` · `POST /public/assessments/:token/start|answer|submit`

## Roles
`viewer` read-only · `recruiter` manage jobs/candidates/assessments/workflows · `admin` + members/settings · `owner` everything. Enforced by the route kernel's `role` guard.

## Internal
- `GET|POST /api/internal/queue/drain` — runs due background jobs; requires `Authorization: Bearer $CRON_SECRET`.
- `GET /api/health` (also `/health`) — liveness and database check.
- `POST /api/v1/webhooks/{clerk,dodo}` — signed provider webhooks (raw body); `POST /api/v1/webhooks/{sourcing-email,inbound-email}/:secret` — path-secret webhooks.

The complete list of endpoints, methods and guards is `web/test/fixtures/express-route-manifest.json`.
