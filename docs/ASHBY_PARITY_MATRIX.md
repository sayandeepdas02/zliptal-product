# Ashby parity matrix

Last updated: 2026-11-28 · Branch `claude/zliptal-ashby-parity-25f55f`

## Evidence and limits (read first)

- **REA was not available.** The `rea` binary and its MCP server are not installed in this environment, so no reverse-engineering toolkit run happened. Nothing below is "observed in the authenticated Ashby app": no Ashby test account was provided and authentication is never bypassed.
- The **Ashby column is therefore `UNVERIFIED-REF`**: it records what Ashby publicly documents (marketing site, public docs/API reference) from general knowledge, not a session-verified behaviour. Rows should be re-checked against a real authorised account before being treated as acceptance criteria.
- The **Zliptal column is verified** against this repository (models, services, routes, tests as of this commit).
- Classification: `IMPLEMENTED`, `PARTIAL`, `MISSING`, `ADVANTAGE` (Zliptal ahead), `UNVERIFIED` (not enough evidence either way).
- Priority: P0 core workflow gap, P1 important, P2 nice to have.

## Stack inventory (preserved, not changed)

Next.js 15 App Router single app in `web/`, TypeScript, Mongoose/MongoDB Atlas, Clerk auth, route kernel (`server/api/route.ts`: rate limit → auth → workspace/role/plan/subscription guards → zod validation → controller → service → repository), Mongo-backed job queue, provider interfaces for AI/email/storage/billing/calendar/sourcing, Vitest integration tests against a real MongoDB. See `docs/architecture.md`, `docs/database.md`, `docs/api.md`.

## A. Applicant tracking

| Feature | Zliptal today (files) | Status | Priority | Required change |
|---|---|---|---|---|
| Job create/edit/publish/close/clone | `job.service.ts`, `/api/v1/jobs/**` | IMPLEMENTED | | |
| Job descriptions (AI generate) | `jobs/generate-description` | ADVANTAGE | | |
| Job templates (reusable) | clone only | PARTIAL | P2 | Template entity separate from live jobs |
| Job approvals (pre-publish) | none | MISSING | P1 | Approval chain on `Job`, notify approvers |
| Application forms (custom questions, file/video) | `form.service.ts`, `application-form.model.ts` | IMPLEMENTED | | |
| Public careers page + apply | `careers.service.ts`, `public/**` | IMPLEMENTED | | |
| Candidate profile + resume parse | `candidate.service.ts`, parse queue handlers | IMPLEMENTED | | |
| Activity timeline | `applications/:id/timeline` | IMPLEMENTED | | |
| Tags | labels (`label.service.ts`) | IMPLEMENTED | | |
| Search + filters | `candidates` list filters | PARTIAL | P1 | Saved searches, more filter fields |
| Saved searches/views | none | MISSING | P1 | `saved_views` collection + endpoints |
| Deduplication | unique (job, candidate) only | PARTIAL | P1 | Cross-job duplicate detection and merge |
| Pipeline stages (custom per job) | `stage.service.ts`, `pipeline-stage.ts` | IMPLEMENTED | | |
| Bulk actions | `applications/bulk-action` | IMPLEMENTED | | |
| Bulk import (CSV) | `bulk-import.service.ts` | IMPLEMENTED | | |
| Reject with reason / archive | `applications/:id/reject` | IMPLEMENTED | | |
| Ownership / recruiter assignment | none | MISSING | P1 | `ownerId` on application/job |
| Custom fields (candidate/job) | none | MISSING | P1 | Field definitions + values |
| Per-job access control | `job-access` | ADVANTAGE (finer than role-only) | | |
| GDPR requests | `gdpr.service.ts` | ADVANTAGE | | |

## B. Recruiting CRM / sourcing

| Feature | Zliptal today | Status | Priority | Required change |
|---|---|---|---|---|
| Outbound people search | `sourcing.service.ts` (People Data Labs via Monid) | ADVANTAGE | | |
| Talent lists / pools | `sourcing-list*` | IMPLEMENTED (outbound lists); pools of past applicants MISSING | P1 | "Add applicant to pool", rediscovery |
| Email campaigns + tracking | `sourcing-campaign*`, open/unsubscribe | IMPLEMENTED | | |
| Multi-step sequences | single-send campaigns | PARTIAL | P1 | Step scheduler on the job queue |
| Candidate rediscovery | none | MISSING | P1 | Match past applicants to new jobs |
| Referrals | `referral.service.ts` | ADVANTAGE | | |

## C. Interview management

| Feature | Zliptal today | Status | Priority | Required change |
|---|---|---|---|---|
| Interview scheduling record | `interview.service.ts`, `/applications/:id/interviews`, `/interviews/:id` | **IMPLEMENTED (this change)** | P0 | |
| Interviewer assignment (workspace members only, notified) | same | **IMPLEMENTED** | P0 | |
| Reschedule / cancel / complete | `PATCH /interviews/:id` (+audit, notifications) | **IMPLEMENTED** | P0 | |
| Scorecard templates | `/scorecards` CRUD, settings → Scorecards | **IMPLEMENTED** | P0 | |
| Feedback (per-attribute 1–4, recommendation, summary) | `POST /interviews/:id/feedback` (assigned interviewers only, edit = upsert) | **IMPLEMENTED** | P0 | |
| Feedback roll-up (avg score, distribution, pending) | `GET /applications/:id/feedback` | **IMPLEMENTED** | P0 | |
| Timeline + webhook events (`interview.*`), GDPR erasure cascade, restricted-job access check | events published via `eventBus`; `delete-candidate` handler | **IMPLEMENTED** | P0 | |
| Interviewer inbox | `GET /interviews/mine`, `/app/interviews` | **IMPLEMENTED** | P0 | |
| Independent feedback (viewers see only their own) | `feedbackForApplication` | **IMPLEMENTED** | | |
| Interview plans per job/stage | none | MISSING | P1 | Plan entity linking stage → interview definitions |
| Feedback reminders (email) | in-app notification only | PARTIAL | P1 | Queue handler for overdue feedback |
| Interview kits (question guides) | none | MISSING | P2 | Attach guide to scorecard |
| Debrief / decision view | roll-up only | PARTIAL | P2 | |

## D. Scheduling

| Feature | Zliptal today | Status | Priority | Required change |
|---|---|---|---|---|
| Google Calendar connect + availability | `integrations/calendar/google.ts`, `calendar-connection.service.ts` | IMPLEMENTED (organizer availability) | | |
| Create calendar events for interviews | not wired | MISSING | P0 | Create/update/delete event from `interview.service` (needs Google creds to verify end-to-end) |
| Outlook calendar | none | MISSING (blocked: Microsoft app registration) | P1 | `CalendarProvider` implementation |
| Candidate self-scheduling links | none | MISSING | P0 | Public tokenised page over interviewer availability |
| Multi-interviewer availability intersection | none | MISSING | P1 | |

## E. Offers

| Feature | Zliptal today | Status | Priority | Required change |
|---|---|---|---|---|
| Offer create/send/rescind, public accept/decline page | `offer.service.ts`, `public/offers/:token` | IMPLEMENTED | | |
| Hire (close the loop) | `applications/:id/hire` | IMPLEMENTED | | |
| Offer templates | none | MISSING | P1 | |
| Offer approval chains | none | MISSING | P1 | |
| Offer PDF/doc generation | none | MISSING | P2 | |

## F. Analytics

| Feature | Zliptal today | Status | Priority | Required change |
|---|---|---|---|---|
| Funnel, stage dwell, pipeline health, offer metrics | `analytics.service.ts`, `analytics/**` | IMPLEMENTED | | |
| Source quality, cohort, rejection reasons, job fill rates, leaderboard | `analytics/advanced/**` | IMPLEMENTED | | |
| Interview analytics (feedback turnaround, pass rate) | none | MISSING | P1 | Aggregations over `interviews`/`interview_feedback` |
| Custom report builder, CSV export, saved dashboards | none | MISSING | P2 | |

## G. AI and automation

| Feature | Zliptal today | Status | Priority | Required change |
|---|---|---|---|---|
| Resume parsing | queue handler + AI provider | IMPLEMENTED | | |
| AI screening score + summary | `screening.service.ts` | ADVANTAGE (credit-metered, versioned history) | | |
| AI job description | yes | IMPLEMENTED | | |
| Candidate matching for sourced contacts | `sourcing.scoring.ts` | IMPLEMENTED | | |
| AI interview-feedback summarisation | none | MISSING | P2 | Build on the new feedback data |
| Workflow automation (trigger → action rules) | domain events + webhooks only | PARTIAL | P1 | Rules engine on `EventBus` |
| Notifications | in-app (`notification.service.ts`) | IMPLEMENTED (now incl. interview events) | | |

## H. Organisation and admin

| Feature | Zliptal today | Status | Priority | Required change |
|---|---|---|---|---|
| Workspaces, members, invites, 4 roles | `workspace.service.ts` | IMPLEMENTED | | |
| Teams/departments | none | MISSING | P2 | |
| Audit log (written) | `audit.service.ts` (now also interview/scorecard events) | PARTIAL | P1 | No read API/UI |
| Billing, plans, credits | `billing.service.ts` | ADVANTAGE | | |

## I. Integrations and APIs

| Feature | Zliptal today | Status | Priority | Required change |
|---|---|---|---|---|
| Outbound webhooks (signed, retries, deliveries log) | `webhook-endpoint.service.ts` | IMPLEMENTED | | |
| Inbound email reply threading | `webhooks/inbound-email/:secret` | IMPLEMENTED | | |
| Public REST API with API keys | internal API only (Clerk bearer) | MISSING | P1 | API key model + scoped read/write |
| Job-board syndication | LinkedIn manual share only | PARTIAL | P2 | |
| Slack | none | MISSING | P2 | |
| HRIS | none | MISSING (blocked: vendor accounts) | P2 | |

## Delivered in this change (Milestone 4 slice)

New collections: `scorecard_templates`, `interviews`, `interview_feedback` (additive; no existing collection changed; `notifications.type` enum gained `interview`). Indexes: interviews by (workspace, application, scheduledAt) and (workspace, interviewer, status, scheduledAt); unique (interview, interviewer) on feedback.

Tests: `web/test/integration/interviews.test.ts` covers role enforcement (viewer cannot schedule or create scorecards), membership validation, schedule → notify → inbox → feedback (assignment check, unknown attribute, edit-not-duplicate) → roll-up maths → reschedule → cancel → post-cancel rejections, scorecard deletion keeping the snapshot, and cross-workspace isolation (404s).
