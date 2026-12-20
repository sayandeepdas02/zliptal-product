---
title: 'Greenhouse integrations: the ones worth connecting'
metaTitle: 'Greenhouse integrations: directory and top picks'
description: 'Greenhouse lists 462 partners. See the categories, how Slack, Zoom, LinkedIn, HRIS and assessment tools connect, and which integrations are worth setting up.'
date: '2026-09-21'
updated: '2026-12-20'
author: 'Sayandeep Das'
category: 'Integrations'
featured: false
keywords:
  - 'greenhouse integrations'
  - 'greenhouse integration partners'
  - 'greenhouse integration directory'
  - 'greenhouse slack integration'
  - 'greenhouse zoom integration'
  - 'custom greenhouse integration'
  - 'tools that integrate with greenhouse'
takeaways:
  - "Greenhouse says it has over 400 pre-built integrations, and its partner directory lists 462 across 26 categories. Assessments (114), analytics (87) and video interviewing (64) are the biggest."
  - 'Slack, Zoom, Microsoft Teams, Google Calendar and Outlook 365 are all official integrations, set up inside Greenhouse. Each has limits worth knowing before you roll it out.'
  - 'Check the API version behind a connector: Codility and HackerRank both told customers to move to Harvest v3 ahead of the August 2026 retirement of the older Harvest APIs.'
  - 'If nothing in the directory fits, Greenhouse webhooks and the Harvest API let you build your own connection, and Zapier and Make are both listed as partners.'
---

Greenhouse integrations number over 400 by its own count, and its partner directory lists 462. You do not need most of them. A typical team sets up five or six: a calendar and video tool, Slack, an assessment or background check provider, LinkedIn Recruiter, and an HRIS.

This guide shows how the directory is organised, then goes through the integrations people ask about most, with the setup steps, limits and plan requirements that the marketing pages skip. Where Greenhouse's own pages were silent, we say so. Details come from Greenhouse's directory and support center, read on 20 December 2026.

## Quick answers

| You want to | Use | How it connects |
|---|---|---|
| Get hiring alerts in Slack | Greenhouse's Slack app | Each user adds it in their own Account Settings |
| Add Zoom links to interviews | Zoom integration | Set up once for the whole organisation by a Zoom admin |
| Add Teams links to interviews | Microsoft Teams integration | Needs the Outlook 365 integration switched on first |
| See LinkedIn Recruiter data in Greenhouse | LinkedIn Recruiter System Connect | One-time admin setup, then each user connects |
| Send coding tests | HackerRank or Codility | Connected through Harvest v3 with OAuth |
| Order background checks | Checkr, Sterling and others | Ordered and tracked on the candidate profile |
| Send hires to your HR system | An HRIS connector | See our [Greenhouse HRIS integrations](/blog/greenhouse-hris-integrations) guide |
| Connect something that is not listed | Webhooks, the API, Zapier or Make | You build or configure it |

## Greenhouse integrations by category: what is in the directory

Greenhouse's directory is called the Greenhouse Partner Directory, and its pages simply say "Integrations". It lists 462 partners. A partner can sit in more than one category, so the category counts add up to more than 462. The larger ones:

| Category | Partners | Examples from the directory |
|---|---|---|
| Assessments | 114 | Alooba, Arctic Shores, Bryq, plus HackerRank and Codility |
| Recruitment optimization and analytics | 87 | BrightHire, Bryq, Benchmarket |
| Video interviewing | 64 | BrightHire, Cammio, Canditech |
| Productivity and collaboration | 58 | Slack, Zapier, Make, Metaview |
| Job boards | 50 | Glassdoor, Dice, Built In |
| Background checks | 43 | Checkr, Certn, Accurate |
| Sourcing | 38 | Entelo, Findem, hackajob, AmazingHiring |
| HRIS | 34 | BambooHR, HiBob, Personio, Paylocity |
| Onboarding | 32 | Deel, ChartHop, Enboarder |
| Reference checks | 23 | In the Screening tools group |
| Scheduling | 20 | Calendly, GoodTime, Google Calendar, Outlook 365 |
| Referral sourcing | 12 | Boon, Juicebox, Paraform, Teamable |

The directory also has filters for AI (157 partners) and DE&I (132 partners), and it highlights four preferred partners: ChartHop, Checkr, Criteria Corp and Deel. Most category pages show 16 partners at a time and sort alphabetically, so a long category rewards a search over scrolling.

## Slack

Greenhouse's Slack integration sends recruiting notifications to a Slack channel or directly to you. It is available on Core, Plus and Pro, and on the older Essential, Advanced and Expert tiers. Any user with Basic access or above can set it up.

Each person connects their own account: open Account Settings, choose Add to Slack, pick a channel and click Allow. You can then switch on these notifications for all jobs or job by job:

- New applicants, internal applicants, referrals and agency submissions
- New scorecards and scorecard reminders
- Approval requests, jobs approved to start recruiting, and fully approved offers
- @mentions in candidate notes and scorecards

Approvals are the most useful part. Job and offer approvals show approve and reject buttons, so a hiring manager can sign off without opening Greenhouse. The first time, Slack asks them to re-authorise.

Three limits matter. You can pick only one channel, and changing it means disconnecting and reconnecting. Greenhouse recommends sending notifications to Slackbot, which messages you privately, because a shared channel can reveal approval or candidate status to people who would not see it in Greenhouse. And @mention emails keep coming alongside the Slack message.

## Zoom and Microsoft Teams

Both are official, and both add a video link while you schedule an interview. They behave differently.

**Zoom** is set up once for the whole organisation. Someone with a Zoom admin account connects it from Integrations, and Greenhouse Recruiting must be approved in your Zoom App Marketplace. After that, anyone who can schedule interviews picks Add Video Conferencing, then Zoom, and chooses the host. Greenhouse's directory page says it is free to all customers.

- **One link or many:** Schedule All creates one shared link for back-to-back interviews. Scheduling interviews one at a time creates separate links.
- **Fixed settings:** meeting IDs are random and always include a password.
- **The host cannot be changed** after scheduling. You have to delete the interview and schedule it again.
- **Cancelling in Greenhouse does not cancel the Zoom meeting.**
- **Avoid Personal Meeting IDs,** which can produce two links.

**Microsoft Teams** needs the Outlook 365 integration switched on first, then it appears as a video option. If it does not appear, your Outlook 365 admin has to allow external access and let anonymous users join meetings. Schedule All creates a separate Teams link for each interview, and sharing one link means pasting it in by hand.

Google Calendar and Outlook 365 are both listed under Scheduling, built by Greenhouse itself.

## LinkedIn Recruiter

LinkedIn Recruiter System Connect links LinkedIn Recruiter with Greenhouse, so recruiters see Greenhouse candidate data without switching tools. Setup is a one-time job for a Greenhouse Site Admin who is also a LinkedIn Recruiter Admin. After that, each user connects their own account. It is not available for Recruiter Lite accounts.

RSC+, the newer version, continuously pulls candidate, job and application information from Greenhouse to feed LinkedIn's Hiring Assistant. It needs an active Hiring Assistant seat.

## Assessments

Assessments are the biggest category by far, with 114 partners, so start with the platforms most engineering teams already use.

**HackerRank.** Recruiters send test invitations from a candidate's profile and see scores there. HackerRank's own guide (updated February 2026) lists three requirements: a recruiter licence, because developer accounts cannot send tests this way; the same email address on both platforms; and a Harvest v3 connection. It separates an Enhanced integration for new users from a Standard legacy one.

**Codility.** Its current routes are Advanced Screen and Advanced Interview, both using OAuth. Advanced Screen adds a more detailed report in Greenhouse, including plagiarism results and a task-by-task breakdown. Codility's documentation says the legacy integrations could not be supported after Greenhouse's Harvest v1 deprecation.

If you hire outside engineering, browse the directory's Assessments category for skills and personality tests, and ask each vendor which Greenhouse API version it uses.

## Background checks

Per Greenhouse's support center, with Checkr you order and review checks on the candidate's profile. The status shows in the Background Check section of the Application tab, and a Checkr Report link opens the full report. Timing runs from a few minutes to a few weeks, depending on the check type, the candidate's location and local courthouse operations.

Sterling, a First Advantage company since the October 2024 acquisition, has several Greenhouse integrations that behave differently. The Interactive version exports a candidate from the Background Check stage and shows New, Pending or Complete. A Seamless Enhanced version sends an e-invite automatically when a candidate reaches a set stage. A separate APAC version posts status, score and report URL back. First Advantage also has its own. Ask which one your contract includes.

## Sourcing and scheduling

**Gem.** Greenhouse's support center lists duplicate checking against Greenhouse candidates, one-click upload from Gem and automatic email sync, which Gem has to switch on. Gem's help center is clear on timing: adding or updating an interview syncs hourly, and bulk actions taken in Greenhouse do not sync back to Gem automatically.

**GoodTime** automates interview scheduling with interviewer selection, load balancing and panel coordination. It suits loops where coordinating several people adds days to the timeline.

**Calendly** is self-serve scheduling, built and supported by Greenhouse. Recruiters send their own link, or another user's link on the same job, from inside Greenhouse. The support article names a real limit: stages with several interviews or several Calendly events cannot be scheduled through it, and the Calendly email type does not support office-specific templates.

## HRIS

Greenhouse sends a new hire to your HR system when a candidate is marked as hired. Our guide to [Greenhouse HRIS integrations](/blog/greenhouse-hris-integrations) covers what syncs, who triggers it and where it breaks.

Two short notes. Greenhouse describes two native Workday connections: Hire Link for Workday, which creates a pre-hire profile when a candidate is marked hired (beta, enabled through your account manager when we checked in November 2026), and HRIS Link, which imports jobs from Workday. The BambooHR integration is available on Core, Plus and Pro and exports data when a candidate is marked as hired. For tools that connect to BambooHR itself, see our [BambooHR integrations](/blog/tools-that-integrate-with-bamboohr) guide.

## Building your own Greenhouse integration

If nothing in the directory fits, you have four routes:

1. **Webhooks.** Greenhouse can send a signed JSON request to your https endpoint when something happens, such as a candidate being hired, a stage change or an offer being created. If a delivery fails, Greenhouse retries up to seven times over about 15 hours.
2. **The Harvest API,** for reading and writing candidates, jobs and offers. Greenhouse scheduled the removal of Harvest v1 and v2 for 31 August 2026, so build on v3. We have not reviewed the v3 docs.
3. **The Candidate Ingestion API,** which lets sourcing partners submit candidates to Greenhouse. Whether non-partners can use it is not stated.
4. **Zapier or Make,** both listed in the directory. They suit simple jobs, such as posting a shortlist into Greenhouse, without code.

Zliptal connects this way. It has no native Greenhouse app, but it sends signed webhooks for events such as a candidate being shortlisted, changing stage or being hired, and you can route them into Greenhouse with Zapier, Make or a short script.

## What to check before you connect an integration

The differences that matter were rarely on the marketing page. Ask these before you commit:

| Check | What to ask | Example from the docs |
|---|---|---|
| API version | Does the connector use Harvest v3? | HackerRank and Codility both migrated customers off legacy integrations in 2026. |
| Direction | One-way push or two-way sync? | BambooHR exports on hire only; Gem syncs both ways. |
| Timing | Is it real-time, scheduled or manual? | Gem syncs interview updates hourly. |
| Limits | What can't it do? | Calendly cannot schedule stages with several interviews. |
| Access and plan | Who enables it, and on which Greenhouse tier? | Zoom needs a Zoom admin; Hire Link for Workday goes through your account manager. |
| Cost at your volume | Who bills for tests and checks? | HackerRank needs a recruiter licence; background checks are billed by the vendor. |

Export one real hire or run one real test before rollout, and compare every field in the destination with what Greenhouse holds. Custom fields and attachments are where gaps hide.

## Using Zliptal alongside Greenhouse

Greenhouse has structured hiring and, now, AI matching of its own. Talent Matching, part of Greenhouse Real Talent, matches resumes against recruiter-defined, weighted calibrations, and Greenhouse says it does not make hiring decisions. In May 2026 Greenhouse added Voice AI interviews.

Zliptal works before Greenhouse instead. It scores every applicant on its own careers page and pipeline, with a written summary, strengths and concerns, so a recruiter opens Greenhouse to a ranked shortlist. Pricing starts at {{price:pro:monthly}} a month. [Create your Zliptal workspace](/sign-up) and run it alongside your Greenhouse instance.

## Frequently asked questions

### Does Greenhouse integrate with Slack and Zoom?

Yes, both. The Slack app sends recruiting notifications and lets people approve jobs and offers from Slack. The Zoom integration adds a Zoom link to interviews you schedule in Greenhouse. Both are available on Core, Plus and Pro.

### How many integrations does Greenhouse have?

Greenhouse's integrations site says over 400 pre-built integrations, and its directory lists 462 partners (checked 20 December 2026). Some third-party sites quote 500 or more by counting differently, so treat any single figure as approximate.

### Where is the Greenhouse integration directory?

At integrations.greenhouse.com, which Greenhouse calls its Partner Directory. You can browse by category, by region and by feature, including AI and DE&I.

### Which assessment platforms integrate with Greenhouse?

The directory lists 114 assessment partners. HackerRank and Codility are the best-known for engineering roles, and both connect through Harvest v3. Check each vendor's setup guide for licence requirements.

### How do I integrate Greenhouse with LinkedIn Recruiter?

Use LinkedIn Recruiter System Connect. A Greenhouse Site Admin who is also a LinkedIn Recruiter Admin does the one-time setup, then each user connects their own account. It is not available for Recruiter Lite.

### Can I build a custom Greenhouse integration?

Yes. Use webhooks to react to events, the Harvest API to read and write data, and Zapier or Make if you want no code. Build on Harvest v3, because v1 and v2 were scheduled for removal on 31 August 2026.

### Does Greenhouse have built-in AI screening?

Yes. Greenhouse Real Talent, launched in June 2025, includes Talent Matching, which matches resumes against recruiter-defined, weighted calibrations, alongside spam and fraud detection. Greenhouse's February 2026 release notes say Real Talent is available through your account team. A separate tool such as Zliptal makes sense when you want screening to happen before candidates reach Greenhouse.

### Can I use Zliptal without Greenhouse?

Yes. Zliptal is a standalone AI-native ATS with its own pipeline, careers page and analytics. Our [Greenhouse alternatives](/blog/greenhouse-alternatives) guide compares it with nine other options.

## Related reading

- [Greenhouse HRIS integrations](/blog/greenhouse-hris-integrations)
- [Greenhouse pricing](/blog/greenhouse-pricing)
- [Greenhouse alternatives](/blog/greenhouse-alternatives)
- [Lever integrations](/blog/tools-that-integrate-with-lever)
- [Ashby integrations](/blog/tools-that-integrate-with-ashby)
