# Security

## AuthN / AuthZ
- Bearer token verified on every authenticated request (Clerk session token; a signed dev test token only outside production). Users are mirrored into Mongo.
- The route kernel runs `authenticate → workspace → subscription/plan/feature → role → job access` per route. Resource ownership is checked in services. The web client never decides authorization.
- Workspace isolation: every org-owned query is scoped by `workspaceId`; non-members get 403.

## Public surface
- Candidate endpoints live under `/public/*`, are rate-limited, and are token/slug-gated. A candidate token authorizes only its own operation — never reading other candidates or workspace data.
- Application submission validates all fields, checks file MIME/extension/size **and content signature** (magic bytes), and detects duplicates.

## Files
- Resumes live in object storage, never Mongo. Access is via **short-lived signed URLs** (5 min); the mock adapter signs local files with an HMAC + expiry.
- Candidate uploads go straight to storage with presigned PUT URLs (type and size pinned). The server re-checks size and magic bytes from the stored object and only accepts keys under that job's `pending/` prefix before moving them.

## Transport & input
- Secure headers from `next.config.mjs`; the API is same-origin (CORS only on `/api/v1/public/**` GETs); per-route rate limits (login, public apply, upload, AI) stored in MongoDB.
- Zod validation on body/query/params. Mongo queries use parameterized filters and escape user-supplied regex — never string-interpolated.
- The route kernel's error mapper never leaks stack traces in production; 5xx errors go to Sentry.

## Reliability & audit
- Idempotency keys on external operations (email, resume parse, assessment invites) via the queue's partial unique index.
- `audit_logs` records job/candidate/assessment/workflow actions.
- Structured logging (pino) redacts `authorization`, `password`, `apiKey`, and resume content; sensitive data is never logged.

## Not yet wired (roadmap)
- Sentry / PostHog integration points exist in config but are inert without keys.
- Webhook signature verification and data-retention (`deleteCandidateData` / `anonymizeCandidate`) are designed for but not implemented in V1.

## Interview feedback
- Feedback is per interviewer; only an assigned interviewer can submit it (enforced in `interview.service`, not the route role guard, so viewer-role collaborators can interview). Recruiters and above see all feedback for an application; viewers see only their own, which keeps panel opinions independent.
- Interviewers must have access to the job (`restrictedTo`), and every interview lookup re-checks the application's job access and workspace.
