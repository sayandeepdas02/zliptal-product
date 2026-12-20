---
title: 'BambooHR integrations: 10 tools and ATS partners worth connecting'
metaTitle: 'BambooHR integrations: 10 tools and ATS partners'
description: 'Already on BambooHR? Here are 10 tools that integrate with it for AI screening, job boards, assessments, background checks, scheduling and onboarding.'
date: '2026-09-18'
updated: '2026-12-21'
author: 'Sayandeep Das'
category: 'Integrations'
featured: false
keywords:
  - 'bamboohr integrations'
  - 'tools that integrate with bamboohr'
  - 'bamboohr marketplace'
  - 'bamboohr applicant tracking'
  - 'bamboohr recruiting'
takeaways:
  - "BambooHR's recruiting module is deliberately light: job posts, applications and a basic pipeline. Its pricing page lists AI for HR data questions but none for hiring, and caps open jobs at 5, 25 or 50 depending on plan."
  - "Its marketplace states over 150 integrations (checked November 2026). For hiring, the gaps worth filling are screening, sourcing, skills tests, scheduling and video interviews."
  - 'Check what is native before you add a tool: BambooHR already offers offer-letter e-signatures and background checks inside its ATS.'
  - 'Keep BambooHR as the HR system of record and let hired candidates flow into it automatically.'
  - 'Zliptal can run the whole hiring workflow and hand hires to BambooHR through a webhook and an automation tool.'
---

BambooHR integrations number more than 150 in its marketplace, and the ones that matter for hiring fall into a few groups: job boards, assessments, background checks, interview scheduling and onboarding. Its built-in recruiting module is deliberately light, so most teams add one or two of these to cover what it leaves out. A BambooHR integration is a connection, listed in its marketplace or built on its API, that shares applicant or employee data so nobody retypes it. The marketplace figure is BambooHR's own claim, checked November 2026.

BambooHR is built for small-to-mid-market companies that want HR, time tracking and basic recruiting in one platform. It does the core job well, with employee records, PTO and onboarding, but its recruiting module is intentionally simple. That is a feature, not a bug, as long as you connect the right tools to fill the gaps. This guide covers 10 BambooHR integrations that extend it into a fuller hiring stack. If you recruit in Greenhouse and run HR in BambooHR, our [Greenhouse integrations guide](/blog/tools-that-integrate-with-greenhouse) covers the recruiting side, and our guide to [improving your hiring process](/blog/how-to-improve-recruitment-process) covers the process itself.

## BambooHR integrations at a glance

| Tool | Category | Best for | Data flow |
|---|---|---|---|
| Zliptal | Sourcing and AI screening | A ranked shortlist instead of an unread pile | Webhook out, then automation into BambooHR |
| Indeed | Job board | Applicant volume landing straight in BambooHR | Jobs out, applicants in |
| Criteria Corp | Assessment | Aptitude and personality testing | Invites out, results back |
| eSkill | Assessment | Measurable skills for high-volume roles | Invites out, results back |
| Checkr | Background checks | Checks started inside BambooHR | Orders out, status back |
| Cronofy | Interview scheduling | Panel interviews booked from the candidate record | Two-way |
| Hireflix | Video interviews | One-way video interviews | Invites out, status and link back |
| Enboarder | Onboarding | Onboarding that starts when an offer is accepted | Two-way |
| Greenhouse | Recruiting ATS | Greenhouse for hiring, BambooHR for HR | One-way, on hire |
| Slack | Communication | Time-off and directory lookups in Slack | HR data, not hiring alerts |

## How BambooHR integrations expand its hiring tools

BambooHR's applicant tracking handles job postings, application collection and basic pipeline management, and it is included in every plan. Its pricing page (checked November 2026) caps open jobs by plan: 5 on Core, 25 on Pro and 50 on Elite. Where it stops short:

- **No AI screening.** The pricing page lists an AI assistant for HR data questions but no AI features for hiring, so applications arrive and sit until someone reads them.
- **No assessments on the ATS page.** Skills tests and take-homes need a separate tool.
- **No outbound sourcing.** BambooHR collects inbound applicants but does not help you find people who have not applied.

What it does include matters as much: customisable offer-letter templates with electronic signatures, background checks ordered and reviewed in the ATS, and job-board posting to Indeed, ZipRecruiter and LinkedIn, according to BambooHR's applicant tracking page. BambooHR also sells its own payroll. Integrations solve the gaps without replacing BambooHR as the HR system of record. Candidate data flows from specialised tools into BambooHR's pipeline, and hired employees flow into BambooHR's HR module.

## Sourcing integrations

### 1. Zliptal

Zliptal is an AI-native hiring platform that scores every applicant against your job requirements the moment they apply. For BambooHR users, it replaces the manual resume-reading step: you open a ranked shortlist with scores, summaries and reasoning instead of an unfiltered pile.

**How it connects:** There is no native BambooHR integration yet. Zliptal runs its own pipeline and careers page, and sends signed webhooks (an HMAC signature in the request header) for events such as a candidate being shortlisted, changing stage or being hired. Route those events into BambooHR with an automation tool such as Zapier or Make, or a short script against BambooHR's API, and your shortlist reaches BambooHR without anyone rereading resumes.

**Why it fits BambooHR teams:**
- Small teams using BambooHR often have no dedicated recruiter, and AI scoring takes the first pass through every application so nobody has to read the whole pile
- A built-in careers page, custom application forms and shared notes for your team reduce the number of additional tools needed
- Pipeline stages are customisable to mirror your BambooHR workflow

**Pricing:** Starts at {{price:pro:monthly}}/month. [Get started with Zliptal →](/sign-up)

## Job board integrations

### 2. Indeed

Indeed is the largest job board globally and has a direct integration with BambooHR. Per BambooHR's marketplace listing, external jobs you create or update in BambooHR are sent to Indeed through an XML feed, and Indeed Apply lets candidates apply from any device. Candidate details such as name, contact information, resume, cover letter and education sync into BambooHR, and you can sponsor a job with one click. One caveat from the listing: Indeed decides which jobs it publishes, and jobs with similar titles may not appear unless they are sponsored.

**Best for:** Teams that rely on job board volume and want applicants to land directly in BambooHR without manual import.

## Assessment integrations

### 3. Criteria Corp

Criteria provides pre-employment aptitude, personality and skills assessments. Criteria's integration page says invitations can go out automatically when candidates reach a set stage or in bulk from BambooHR, results are posted to both systems, and Criteria jobs can be linked to BambooHR requisitions. It is included in all Criteria subscriptions and can take up to 48 hours to activate.

**Best for:** Teams hiring for roles where cognitive ability, personality fit or specific aptitudes matter, such as sales, customer support and operations.

### 4. eSkill

eSkill offers customisable skills tests across hundreds of job functions, including typing, software proficiency and industry knowledge. eSkill's integrations page features BambooHR: assessments sync, invitations go out from BambooHR, and results appear on candidate profiles.

**Best for:** High-volume hiring for roles with measurable technical or administrative skills, such as data entry, accounting and call centre work.

## Background check integrations

### 5. Checkr

Checkr provides API-driven background checks. Per BambooHR's marketplace listing, you start a check from a candidate's profile, choose a screening package, and results come back inside BambooHR. The sync carries the candidate ID, name, email and background check statuses, and the candidate ID must match in both systems, so check how your records are numbered before you start. If you were looking for GoodHire, it now sits under Checkr: Greenhouse's support center refers to a legacy GoodHire by Checkr integration, and BambooHR's GoodHire listing page opens Checkr's listing, so Checkr is the one to evaluate.

**Best for:** Growing companies that want checks ordered and read in the same place, with a compliance workflow built in. BambooHR's ATS also offers its own background checks, so compare before adding a vendor.

## Interview and scheduling integrations

### 6. Cronofy

Cronofy adds interview scheduling inside BambooHR. From a candidate email, a recruiter uses a Schedule Interview button to create a personalised link, and Cronofy combines interviewers' live availability so candidates can self-schedule, including multi-person and panel interviews. Scheduled interviews and changes sync back to BambooHR. The listing says there is a 14-day trial and then pricing per active user per month, so cost scales with how many interviewers you have.

**Best for:** Teams running panel interviews or many interviews a week, where back-and-forth over calendars is the bottleneck.

### 7. Hireflix

Hireflix sends one-way video interviews without leaving BambooHR. Per BambooHR's listing, you invite candidates individually or in bulk by changing their status to Send Hireflix Interview, by email, SMS or WhatsApp. When a candidate finishes, their BambooHR status updates and a link to the recorded answers appears in the candidate's notes. The integration syncs job ID, application ID, status, name and email.

**Best for:** High-volume screening where a first-round video answer saves a live call.

## Onboarding and handoff integrations

### 8. Enboarder

Enboarder runs onboarding for new hires. Per BambooHR's listing, a workflow starts when you update a candidate's status to show an offer has been accepted, and employee fields such as ID, work email, hire date and manager flow to Enboarder. Information gathered during onboarding is sent back through a webhook to the BambooHR API. The hire date sets the timing of messages and manager prompts.

**Best for:** Companies that want a structured pre-boarding and onboarding experience that starts the moment an offer is accepted.

### 9. Greenhouse

If you recruit in Greenhouse and keep HR in BambooHR, the connection is one-way and happens on hire. BambooHR's listing says data is pushed when a candidate is marked as hired in Greenhouse, covering name, emails, phone numbers, hire date, job title, department, location mapped from the Greenhouse office, and candidate documents. The documents must be uploaded before the candidate is exported. Greenhouse's support center says the integration is available on its Core, Plus and Pro tiers.

**Best for:** Companies that outgrew BambooHR's recruiting module, moved hiring to Greenhouse and want the hire to land in BambooHR without retyping.

## Communication integrations

### 10. Slack

BambooHR's Slack app is an HR tool more than a recruiting tool. According to its marketplace listing, employees can look up coworkers, check and request time off and see who is out, and managers get approval alerts for time off and timesheets. It matches people by email address and does not provision users. It does not post new-applicant or stage-change alerts, so if you want hiring updates in Slack, use an automation tool or a screening platform that sends webhooks.

**Best for:** Teams that live in Slack and want HR self-service there. Treat it as an HR convenience, not part of the hiring workflow.

## Which BambooHR integrations do most teams connect first?

BambooHR's marketplace is organised by category: payroll, performance, applicant tracking systems, time tracking and scheduling, learning and training, and benefits administration. On its own marketplace page, the best sellers it lists are Checkr (background checks), Greenhouse (recruiting and onboarding), Culture Amp (engagement), Cronofy (interview scheduling), Remote (global payroll) and TalentLMS (learning).

It also lists apps at no extra cost, including a Slack app, Google and Microsoft single sign-on, SAML and Indeed. So the first connections most small teams make are usually sign-on, Slack and a job board, then background checks once they hire. The hiring-specific ones are covered below.

## How do you connect a tool BambooHR does not list?

You have two routes. BambooHR has an API, and its own marketplace page invites customers to ask about custom integrations. Or you can use an automation tool such as Zapier, which connects BambooHR to other apps with triggers such as a new employee. Either way, decide before you start which system owns each field, because two systems that both write to the same field will overwrite each other.

## Does BambooHR have its own ATS, or do you connect one?

Both. BambooHR has a built-in applicant tracking system, and its own page says it comes with your BambooHR Advantage package, with a Hiring mobile app for iOS and Android. BambooHR's pricing page, checked November 2026, lists 5 open jobs on Core, 25 on Pro and 50 on Elite. If you need more jobs than that, or features it lacks such as video interviews or candidate texting, you can connect a separate ATS.

BambooHR keeps an Applicant Tracking Comparison Matrix of its integrated ATS partners, nine in total. It compares them on twelve features, including resume parsing, interview scheduling, candidate texting, video interviews, a mobile app and GDPR compliance. The partners we saw on it, at BambooHR's Basic tier, were Hireology, JobScore and Jobvite. BambooHR also lists Pinpoint, HireQuotient and Spark Hire Recruit in its integrations directory. We could not see the matrix's other six entries or tiers.

BambooHR says its marketplace has more than 150 integrations in all, not 150 for hiring. For job posting it names Indeed, ZipRecruiter and LinkedIn, and for hiring and onboarding it names Checkr, Cronofy and Enboarder. The page does not explain what data each integration syncs, so ask each vendor which fields move, in which direction.

## What to check before you connect a BambooHR integration

Reading BambooHR's marketplace listings and the partners' own pages in November 2026, the useful details were in the small print. Run through this list before you connect anything.

| Check | What to ask | Example from the listings |
|---|---|---|
| Two-way sync or one-way push | Does data flow both ways? | Greenhouse pushes on hire only; Enboarder and Cronofy sync back. |
| Field mapping | Which fields carry over, and what must exist first? | Checkr needs the same candidate ID in both systems; Greenhouse documents must be uploaded before export. |
| Who owns the data | Where does the full result live? | Hireflix answers and Checkr reports stay with the vendor, with a link in BambooHR. |
| Native alternative | Does BambooHR already do this? | Offer e-signatures and background checks are native in its ATS. |
| Setup effort | How long to activate? | Criteria can take up to 48 hours. |
| Cost at your volume | Priced per test, per check or per user? | Cronofy bills per active user after its trial. |
| Plan limits | Will you hit the open-jobs cap? | Core allows 5 open jobs, Pro 25, Elite 50. |

Pilot on a single role first. Compare a candidate's record in both systems after each stage change, and write down who can switch the connection off. If an integration is a one-way push, decide where edits are made so your two systems don't drift apart.

## Add Zliptal to your BambooHR stack

BambooHR collects applications. Zliptal tells you which ones are worth reading. Together, they give small teams a full hiring workflow: AI screening, pipeline management and offers in Zliptal, then BambooHR's HR module once the hire is made.

[Get started with Zliptal](/sign-up) and try it on your next open role.

## Frequently asked questions

### Does BambooHR have built-in AI screening?

Not as of November 2026. BambooHR's applicant tracking collects and organises applications, and its pricing page lists AI features for HR data questions but none for hiring. It does not score, rank or summarise applicants. Tools like Zliptal add an AI screening layer that works alongside BambooHR's pipeline.

### Can I use Zliptal as my main ATS instead of BambooHR's recruiting module?

Yes. Zliptal covers the full hiring workflow: sourcing on the Max plan, AI screening, interviews on your Google Calendar and offers. When someone is hired, its `candidate.hired` webhook can hand them to BambooHR for onboarding through an automation tool. You get a purpose-built ATS while BambooHR stays your HR system. See how it compares in our guide to the [best applicant tracking systems for small businesses](/blog/best-applicant-tracking-systems).

### How many integrations does BambooHR support?

BambooHR's marketplace states over 150 integrations (checked November 2026), across recruiting, payroll, benefits, time tracking and performance management. The depth varies: some are two-way syncs, others are one-way data pushes.

### Does BambooHR have its own applicant tracking system?

Yes. BambooHR's built-in ATS covers job posting, candidate communications, interview scheduling, offer letters with e-signatures and hiring reports, and it has a hiring mobile app. Open jobs are limited by plan: 5 on Core, 25 on Pro and 50 on Elite, as of November 2026. If you hire in bursts, count your peak number of simultaneous roles before choosing a plan.

### Which ATSs integrate with BambooHR?

BambooHR's comparison matrix lists nine integrated ATS partners. Hireology, JobScore and Jobvite are among them, and Pinpoint, HireQuotient and Spark Hire Recruit have listings in its directory. Confirm the current list and tier on BambooHR's integrations page.
