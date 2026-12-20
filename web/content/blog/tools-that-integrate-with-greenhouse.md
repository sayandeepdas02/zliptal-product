---
title: 'Top tools that integrate with Greenhouse to improve hiring workflows'
metaTitle: '11 best Greenhouse integrations by category'
description: 'Greenhouse states 400+ integrations across sourcing, scheduling, assessment, background checks and HRIS. Here are the 11 strongest tools by category.'
date: '2026-09-21'
updated: '2026-11-27'
author: 'Sayandeep Das'
category: 'Integrations'
featured: false
keywords:
  - 'greenhouse integrations'
  - 'tools that integrate with greenhouse'
  - 'greenhouse marketplace'
  - 'greenhouse ats integrations'
  - 'greenhouse api'
takeaways:
  - "Greenhouse states over 400 pre-built integrations and its directory lists 462 partners (checked November 2026). The ones worth adding fill real gaps in sourcing, scheduling, assessments, background checks and HRIS."
  - 'Greenhouse now ranks applicants itself with Talent Matching (part of Real Talent) and added Voice AI interviews in May 2026, so an outside screening tool has to work differently to earn its place.'
  - 'Check the API version behind a connector: Codility and HackerRank both told customers to move to Harvest v3 integrations ahead of the August 2026 retirement of the older Harvest APIs.'
  - 'Within a category, choose on integration depth (two-way sync beats one-way), price at your volume and the bottleneck it removes.'
  - 'Zliptal connects through signed webhooks and an automation tool such as Zapier, not a native Greenhouse app.'
---

A **Greenhouse integration** is a connection between Greenhouse Recruiting and another tool, built on Greenhouse's Harvest API or a partner-built connector, that moves candidates, jobs, scores or hires between the two systems. Greenhouse states over 400 pre-built integrations, and its partner directory lists 462 partners (checked November 2026).

Greenhouse is one of the most widely adopted applicant tracking systems for scaling companies. Its structured hiring framework of interview kits, scorecards and approval chains gives teams a repeatable process, and integrations let them extend it with specialised tools at every stage. This guide covers 11 Greenhouse integrations across five categories, chosen for integration depth and the specific problem they solve. If your team runs Lever or Ashby instead, see our guides to [Lever integrations](/blog/tools-that-integrate-with-lever) and [Ashby integrations](/blog/tools-that-integrate-with-ashby).

## Greenhouse integrations at a glance

| Tool | Category | Best for | Data flow |
|---|---|---|---|
| Zliptal | Sourcing and AI screening | Scoring applicants before they reach Greenhouse | Webhook out, then automation into Greenhouse |
| LinkedIn Recruiter System Connect | Sourcing | Teams with LinkedIn Recruiter seats | Two-way connection |
| Gem | Sourcing and outreach | Multi-step outreach with full attribution | Two-way, on a sync schedule |
| GoodTime | Scheduling | Complex, multi-round interview loops | Reads plans, writes events |
| Calendly | Scheduling | Simple one-on-one screens | Links out, events back |
| HackerRank | Assessment | Engineering hiring at any scale | Invites out, scores back |
| Codility | Assessment | Custom coding tasks and scoring rubrics | Invites out, reports back |
| Checkr | Background checks | Fast checks at the offer stage | Orders out, status back |
| Sterling (a First Advantage company) | Background checks | Global and regulated-industry screening | Varies by Sterling product |
| Workday | HRIS | Enterprises that run HR on Workday | Hires out, requisitions in |
| BambooHR | HRIS | Small and mid-size teams on BambooHR | One-way, on hire |

## How Greenhouse integrations work

Greenhouse works best as the centre of your hiring workflow: the system of record for candidates, stages and decisions. Integrations feed into it (sourcing tools push candidates in) and act on it (assessment tools trigger when candidates reach a stage), but Greenhouse owns the pipeline. Most connectors use the Harvest API. Codility's documentation says Greenhouse planned to deprecate Harvest API v1 on August 31, 2026, and HackerRank's migration guide told customers to connect through Harvest v3 before the end of August 2026, so a connector built on the older API may have been replaced or retired.

Three characteristics of a strong Greenhouse integration:

1. **Bidirectional data sync.** Candidates and activity data flow both directions. A sourcing tool pushes candidates into Greenhouse; stage changes in Greenhouse trigger actions in the external tool.
2. **Minimal manual overhead.** If you have to copy-paste data between tools, the integration is not doing its job.
3. **Greenhouse stays the single view.** Recruiters and hiring managers should not need to check a separate dashboard for screening results, assessment scores or background check status.

## Sourcing integrations

### 1. Zliptal

Zliptal is an AI-native hiring platform that scores every applicant against your job requirements the moment they apply. Greenhouse now has AI matching of its own. Talent Matching, part of Greenhouse Real Talent, matches resumes against recruiter-defined, weighted calibrations to help prioritise candidates, and Greenhouse says it does not make hiring decisions. In May 2026 Greenhouse added Voice AI interviews, which give every applicant a first interview with the same questions. Zliptal works before Greenhouse instead, on its own careers page and pipeline, so by the time a recruiter opens Greenhouse every candidate has a score, a written summary and the reasoning behind it.

**How it connects:** There is no native Greenhouse integration yet. Zliptal runs its own pipeline and careers page, and sends signed webhooks (an HMAC signature in the request header) for events such as a candidate being shortlisted, changing stage or being hired. Route those events into Greenhouse with an automation tool such as Zapier or Make, or a short script against Greenhouse's API, and your shortlist reaches Greenhouse without anyone rereading resumes.

**Why it fits Greenhouse teams:**
- Screening happens before Greenhouse, so your Greenhouse setup, interview kits and scorecards stay exactly as they are
- Every score comes with a summary, strengths and concerns, so reviewers can see why a candidate ranked where they did
- Analytics complement Greenhouse's reporting with channel attribution and drop-off analysis

**Pricing:** Starts at {{price:pro:monthly}}/month. [Get started with Zliptal →](/sign-up)

### 2. LinkedIn Recruiter System Connect

LinkedIn Recruiter System Connect (RSC) links LinkedIn Recruiter with Greenhouse so recruiters can see Greenhouse candidate data without switching tools. Greenhouse's support center says setup is a one-time job for a Greenhouse Site Admin who is also a LinkedIn Recruiter Admin, after which each user connects their own account. It is not available for Recruiter Lite accounts. RSC+, the newer version that feeds LinkedIn's Hiring Assistant, continuously pulls candidate, job and application information from Greenhouse and needs an active Hiring Assistant seat.

**Best for:** Teams with LinkedIn Recruiter seats who want sourcing activity reflected in Greenhouse without manual candidate creation.

### 3. Gem

Gem layers sourcing, outreach sequences and analytics on top of LinkedIn and email. Greenhouse's support center lists duplicate checking against Greenhouse candidates, one-click upload from Gem and automatic email sync, which Gem has to switch on. Gem's own help center is clear about timing: adding or updating an interview syncs hourly, and bulk actions taken in Greenhouse do not automatically sync back to Gem, whatever the marketing page says about real-time.

**Best for:** Sourcing-heavy teams that run multi-step outreach campaigns and want attribution data in Greenhouse, and can live with an hourly sync.

## Scheduling integrations

### 4. GoodTime

GoodTime automates interview scheduling with interviewer selection, load balancing and panel coordination, and Greenhouse lists it as a scheduling integration. It is built for loops where coordinating several interviewers adds days to the timeline.

**Best for:** Teams with complex, multi-round interview processes where scheduling coordination is the bottleneck.

### 5. Calendly

Calendly provides self-serve scheduling: candidates pick a time from available slots. Greenhouse builds and manages this integration itself, so Greenhouse support handles problems. Recruiters send their own link, or another user's link on the same job, from inside Greenhouse. The support article names a real limit: stages with several interviews or several Calendly events cannot be scheduled through it, and the Calendly email type does not support office-specific templates.

**Best for:** Teams with simpler scheduling needs (one-on-one screens, first-round calls) who want to eliminate the email back-and-forth.

## Assessment integrations

### 6. HackerRank

HackerRank provides standardised coding challenges and technical interviews. Greenhouse's support center says recruiters can send test invitations from a candidate's profile and view scores there, and that setup uses the Harvest v3 API with OAuth. HackerRank's own guide (updated February 2026) adds three requirements: a HackerRank recruiter licence (developer accounts cannot send tests this way), the same email address on both platforms, and a connection to Harvest v3. It also separates an Enhanced integration for new users from a Standard legacy one.

**Best for:** Engineering hiring at any scale, from startups screening 50 applicants to enterprises running thousands of assessments a quarter.

### 7. Codility

Codility offers coding tests with anti-cheating measures and live technical interviews. Its current Greenhouse routes are Advanced Screen and Advanced Interview, which use OAuth. Codility's documentation says Advanced Screen adds a more detailed report in Greenhouse, including plagiarism results, suspicious activity and a task-by-task breakdown. The same documentation says the legacy Greenhouse Screen and Interview integrations could not be supported after Greenhouse's Harvest v1 deprecation and recommends migrating.

**Best for:** Teams that want more control over assessment design, including custom tasks and weighted scoring rubrics.

## Background check integrations

### 8. Checkr

Checkr provides API-first background checks. Per Greenhouse's support center, you order and review checks on the candidate's profile, the status shows in the Background Check section of the Application tab, and a Checkr Report link opens the full report. Timing is honest in that article: from a few minutes to a few weeks, depending on the type of check, the candidate's location and local courthouse operations.

**Best for:** Fast-moving teams that need background checks without bottlenecking the offer stage.

### 9. Sterling

Sterling, now a First Advantage company since the October 2024 acquisition, has several Greenhouse integrations, and they behave differently. Greenhouse's support center describes an Interactive integration, where you export a candidate from the Background Check stage and Greenhouse shows New, Pending or Complete. A Seamless Enhanced version sends an e-invite automatically when a candidate moves to a designated stage. A separate APAC integration posts status, score and report URL back. First Advantage has its own Greenhouse integration as well.

**Best for:** Enterprise and regulated-industry teams that need thorough screening with audit trail documentation. Ask which Sterling or First Advantage integration your contract includes.

## HRIS integrations

For a closer look at what syncs, who triggers it and where it breaks, see our guide to [Greenhouse HRIS integrations](/blog/greenhouse-hris-integrations).

### 10. Workday

Greenhouse has two native Workday connections. Hire Link for Workday exports a candidate when they are marked hired and creates a pre-hire profile to start Workday onboarding; Greenhouse's support center describes it as beta, enabled through your account manager, and it needs a Workday Integration System User. HRIS Link works the other way: with job import enabled, jobs created or updated in Workday sync into Greenhouse, which keeps headcount and recruiting aligned.

**Best for:** Enterprise organisations using Workday as their HRIS who want a recruit-to-hire-to-onboard pipeline.

### 11. BambooHR

Greenhouse's support center says the BambooHR integration exports data when a candidate is marked as hired, and is available on the Core, Plus and Pro tiers. BambooHR's listing names the fields it carries: names, emails, phone numbers, hire date, job title, department, location mapped from the Greenhouse office, and candidate documents, which must be uploaded before the export. For the tools that connect to BambooHR itself, see our guide to [BambooHR integrations](/blog/tools-that-integrate-with-bamboohr).

**Best for:** Small-to-mid-size companies using Greenhouse for recruiting and BambooHR for HR that want to eliminate manual data entry at the point of hire.

## What to check before you connect a Greenhouse integration

Reading Greenhouse's support center and the partners' own help pages in November 2026, the differences that matter were rarely on the marketing page. Ask these before you commit.

| Check | What to ask | Example from the docs |
|---|---|---|
| API version | Does the connector use Harvest v3? | HackerRank and Codility both migrated customers off legacy integrations in 2026. |
| Direction | One-way push or two-way sync? | BambooHR exports on hire only; Gem syncs both ways. |
| Timing | Is it real-time, scheduled or manual? | Gem syncs interview updates hourly. |
| Limits | What can't it do? | Calendly cannot schedule stages with several interviews. |
| Access and plan | Who enables it, and on which Greenhouse tier? | Hire Link for Workday goes through your account manager; the BambooHR integration is for Core, Plus and Pro. |
| Cost at your volume | Who bills for tests and checks? | HackerRank needs a recruiter licence; background checks are billed by the vendor. |

Field mapping deserves its own test. Export one real hire, and compare every field in the destination with what Greenhouse holds; custom fields and attachments are where gaps hide. Also decide who owns the data afterwards. An assessment report or background check lives in the vendor's system, so keep the link in Greenhouse and agree retention terms with the vendor. For the process side, our guide to [improving your hiring process](/blog/how-to-improve-recruitment-process) shows how to tell whether a new tool shortens time to hire.

## Add Zliptal to your Greenhouse stack

Greenhouse gives you structured hiring. Zliptal gives you AI-powered screening so the candidates entering that structure are already the right ones. Together, your team spends its review time on a ranked shortlist instead of the whole pile, without changing how it uses Greenhouse.

[Create your Zliptal workspace](/sign-up) and run it alongside your Greenhouse instance.

## Frequently asked questions

### Does Greenhouse have built-in AI screening?

Yes. Greenhouse Real Talent, launched in June 2025, includes Talent Matching, which matches resumes against recruiter-defined, weighted calibrations, alongside spam and fraud detection. Greenhouse's February 2026 release notes say Real Talent is available through your account team, and Greenhouse says Talent Matching does not make hiring decisions. A separate tool such as Zliptal makes sense when you want screening to happen before candidates reach Greenhouse, with a score, summary, strengths and concerns for every applicant.

### How many integrations does Greenhouse have?

Greenhouse's integrations site states over 400 pre-built integrations, and its directory lists 462 partners (checked November 2026). Some third-party sites quote 500 or more by counting differently, so treat any single figure as approximate.

### How do I choose between Greenhouse integrations in the same category?

Evaluate three things: integration depth (bidirectional vs. one-way), pricing at your scale, and whether the tool solves your specific bottleneck. Two scheduling tools may look similar on paper, but one handles panel coordination while the other only does one-on-one booking.

### Can I use Zliptal without Greenhouse?

Yes. Zliptal is a standalone AI-native ATS with its own pipeline, careers page and analytics. If Greenhouse's pricing is too high for your team, or you do not need its enterprise features, Zliptal can be your primary hiring tool. Our [Greenhouse alternatives](/blog/greenhouse-alternatives) guide compares it with nine other options. [Get started →](/sign-up)
