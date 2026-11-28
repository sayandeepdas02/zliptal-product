# Zliptal implementation roadmap

Companion to `ASHBY_PARITY_MATRIX.md`. Milestones are re-ordered from the brief after auditing the repo: milestones 1–2 (core and advanced ATS), 7 (analytics), 8 (AI) and parts of 3 (CRM) and 6 (offers) already exist, so work starts at the largest genuine gap, interviews.

## Done

- **M4 slice: interviews, scorecards, feedback** (this branch): see matrix section C. Backend, UI (candidate card, `/app/interviews`, Settings → Scorecards), tests.

## Next (in order)

1. **M5 Scheduling (P0)**: push interviews to Google Calendar (create/update/cancel with the existing `CalendarProvider`); candidate self-scheduling page (tokenised public route over interviewer availability, rate-limited like public apply); Outlook provider. *Blocked for end-to-end verification:* Google OAuth credentials; Outlook needs a Microsoft app registration.
2. **M4 remainder (P1)**: interview plans per job stage (auto-suggest interviews when a candidate enters a stage); overdue-feedback reminders via the queue; interview analytics (turnaround, pass rate).
3. **M2 gaps (P1)**: saved searches/views, cross-job dedupe + merge, application owner, custom fields.
4. **M6 (P1)**: offer templates, approval chain, document generation.
5. **M9 (P1)**: rules engine on `EventBus` (trigger → conditions → actions: notify, email, move stage).
6. **M10 (P1)**: audit-log read API + UI, public API keys with scopes, Slack.
7. **M3 (P1)**: applicant talent pools, rediscovery, multi-step sequences.

## Tracking

- **Tech debt:** `next lint` is not configured in this repo (it prompts interactively for an ESLint setup), so lint could not be run; add an ESLint config as a separate change. A local MongoDB is required for the integration suite (`mongodb://127.0.0.1:27017`).
- **Blocked integrations:** Google Calendar end-to-end (credentials), Outlook (app registration), HRIS (vendor accounts), Slack (app).
- **Open verification gap:** the Ashby behaviour in the matrix is unverified (no REA, no authorised Ashby account). Re-validate before treating matrix rows as acceptance criteria.
