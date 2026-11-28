# API

Base URL: `/api/v1` (same origin as the web app). All responses use one envelope:

```json
{ "success": true, "data": {} }
{ "success": false, "error": { "code": "JOB_NOT_FOUND", "message": "Job not found" } }
```

Authenticated requests send `Authorization: Bearer <token>` and, for workspace-scoped routes, `X-Workspace-Id: <id>`. Validation is Zod on body/query/params.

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
