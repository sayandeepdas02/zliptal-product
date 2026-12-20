---
title: 'Ashby integrations: 10 tools worth connecting'
metaTitle: 'Ashby integrations: 10 tools worth connecting'
description: "Ashby lists 250+ integrations and has a public API. Here are 10 that fill real gaps in sourcing, assessment, background checks, HRIS and chat."
date: '2026-09-15'
updated: '2026-12-21'
author: 'Sayandeep Das'
category: 'Integrations'
featured: false
keywords:
  - 'ashby integrations'
  - 'tools that integrate with ashby'
  - 'ashby ats integrations'
  - 'ashby api'
  - 'ashby marketplace'
takeaways:
  - "Ashby's integrations directory states 250+ integrations (checked November 2026), fewer than Greenhouse's 400+, plus a public API for anything missing."
  - 'Ashby already covers scheduling, scorecards, analytics and AI application review, so add tools only where it stops: sourcing, skills tests, background checks and HRIS.'
  - "Ashby's AI marks each criterion as meets, does not meet or undecided and gives no overall score. Zliptal scores every applicant, with a summary, strengths and concerns."
  - "The details differ by tool: Ashby's Rippling push is one-way, its Zoom integration adds meeting links, and HackerRank reports stay hosted on HackerRank."
  - 'Zliptal connects to Ashby through signed webhooks and an automation tool, not a native app.'
---

Ashby integrations number more than 250 out of the box, by Ashby's own count, plus an open API for anything they do not cover. For hiring, the ones most teams connect are assessments (HackerRank, CodeSignal), background checks (Checkr, Sterling), an HRIS (Workday, Rippling) and Slack. An Ashby integration is a connection, from its directory or built on its API, that moves candidate, job or hire data without retyping. The directory figure is Ashby's own claim, checked November 2026, and its partner page says "more than 200", so treat the count as approximate.

Ashby is a modern ATS with an API-first design and unusually strong native analytics, which makes it popular with high-growth tech companies. Its directory is smaller than Greenhouse's, and the API covers what the directory doesn't. This guide covers 10 Ashby integrations across five categories, chosen for the specific gap each one fills. Running Greenhouse or Lever instead? See our [Greenhouse integrations](/blog/tools-that-integrate-with-greenhouse) and [Lever integrations](/blog/tools-that-integrate-with-lever) guides.

## Ashby integrations at a glance

| Tool | Category | Best for | Data flow |
|---|---|---|---|
| Zliptal | Sourcing and AI screening | A ranked, scored shortlist before candidates reach Ashby | Webhook out, then automation into Ashby |
| hireEZ | Sourcing | Outbound sourcing for hard-to-fill technical roles | Two-way |
| HackerRank | Assessment | Verifying coding ability before interviews | Scores and status back to Ashby |
| CodeSignal | Assessment | A standardised technical benchmark | Status and scores back to Ashby |
| Checkr | Background checks | Fast checks without slowing the offer | Status back to Ashby |
| Sterling | Background checks | Screening packages sent at a pipeline stage | Status back to Ashby |
| Rippling | HRIS | Pushing hires into employee records | One-way, Ashby to Rippling |
| Workday | HRIS | Larger organisations on Workday | Requisitions in, hires out |
| Slack | Communication | Hiring updates where the team already works | Notifications out, some replies in |
| Zoom | Communication | Video interview links | Links added to Ashby events |

## How Ashby integrations extend the platform

Ashby already covers more ground natively than most ATS platforms: built-in scheduling, structured scorecards, custom workflows, advanced analytics and AI. Its product-updates page lists an AI Talent Rediscovery feature (May 2026) and an AI Interviewer for structured screening interviews (November 17, 2026), which Ashby says needs human review. Integrations should therefore extend Ashby into areas it does not cover, rather than duplicate features you already pay for.

Three areas where integrations add the most value:

1. **Upstream sourcing and screening.** Ashby manages candidates from pipeline entry onward. Tools that find people who have not applied yet, or rank applicants before they enter the pipeline, add the most.
2. **Specialised assessment.** Ashby's native scorecards handle interview evaluation, but standardised skills tests and coding challenges need dedicated platforms.
3. **Post-offer handoff.** Moving hired candidates from Ashby into HRIS and payroll systems removes the manual data entry that slows onboarding.

## Sourcing integrations

### 1. Zliptal

Zliptal is an AI-native hiring platform that scores every applicant against your job requirements on arrival. Ashby has AI screening of its own. Its documentation says AI-Assisted Application Review returns a status of meets, does not meet or undecided for each criterion you define, with reasoning you can expand, and there is no overall AI score. You can sort by the share of criteria met. Zliptal gives one score per applicant, plus a written summary, strengths and concerns, so you start from a ranked shortlist.

**How it connects:** There is no native Ashby integration yet. Zliptal runs its own pipeline and careers page, and sends signed webhooks (an HMAC signature in the request header) for events such as a candidate being shortlisted, changing stage or being hired. Route those events into Ashby with an automation tool such as Zapier or Make, or a short script against Ashby's API, and your shortlist reaches Ashby without anyone rereading resumes. Ashby takes over from pipeline management onward, while Zliptal handles the screening that happens before.

**Why it fits Ashby teams:**
- Ashby users tend to be opinionated about tooling, and Zliptal's focused approach matches that mindset
- AI scoring replaces manual resume triage without adding another enterprise platform
- Custom application forms and a careers page are included, so there is one fewer tool to manage
- Analytics on sources, funnel drop-off and time to hire complement Ashby's native reporting

**Pricing:** Starts at {{price:pro:monthly}}/month. [Get started with Zliptal →](/sign-up)

### 2. hireEZ

hireEZ (formerly Hiretual) is an AI sourcing platform for finding passive candidates. Ashby's documentation describes the connection as two-way: candidates you source in hireEZ can be sent to Ashby, and candidate profiles from Ashby can be imported into hireEZ and enriched, so you can source from a larger pool built around the people you already know.

**Best for:** Teams doing heavy outbound sourcing for hard-to-fill roles (engineering, data science, niche technical positions) who want sourced candidates to land in Ashby without manual creation.

## Assessment integrations

### 3. HackerRank

HackerRank provides standardised coding challenges, real-world problem simulations and live technical interviews. Ashby's directory says scores and status updates return to Ashby automatically as candidates finish tests, including pass or fail thresholds. HackerRank's own Ashby guide (updated February 2026) is more specific about the limits: recruiters open the full report through a link hosted on HackerRank, and question-by-question scores and reviewer comments are not carried into Ashby.

**Best for:** Engineering-heavy teams hiring software developers, data engineers and technical roles where coding ability must be verified before the interview stage, and where a summary score in Ashby is enough.

### 4. CodeSignal

CodeSignal offers AI-powered coding assessments and certified evaluations. Per Ashby's documentation, you can use CodeSignal tests and certifications as assessments in an interview plan, and attach CodeSignal interviews to Ashby calendar invites. Setup takes a CodeSignal API key pasted into Ashby plus a webhook, and CodeSignal's support article warns that assessment statuses can take up to four hours to show in Ashby.

**Best for:** Teams that want a standardised technical benchmark and are fine with a short lag before results appear.

## Background check integrations

### 5. Checkr

Checkr provides API-driven background checks. Per Ashby's documentation, you add a Checkr activity to a candidate's profile or an interview plan, pick a package, and status updates feed back into Ashby automatically. Checkr's timing guidance in that document is honest: most checks finish within 24 hours, but a check can take anywhere from minutes to weeks depending on type, location and county courthouse operations. Adverse-action management happens in Checkr's dashboard, not in Ashby, and international checks are supported.

**Best for:** Fast-growing startups and tech companies that need background checks without adding days to the offer timeline.

### 6. Sterling

Sterling provides employment screening. Ashby announced its Sterling Check integration on June 12, 2025: you add the background check to an interview plan so it is sent automatically when a candidate enters a stage, or add it manually to a candidate profile. Sterling is now part of First Advantage, which completed its acquisition of Sterling on October 31, 2024, so confirm which contract and account your screening runs under before you connect.

**Best for:** Companies with complex screening packages or hiring in regulated industries, especially if First Advantage is already your screening vendor.

## HRIS integrations

### 7. Rippling

Rippling unifies HR, IT and finance: employee records, payroll, benefits, devices and app provisioning. Ashby's documentation describes the Rippling integration as one-way, from Ashby to Rippling. After a candidate accepts an offer and is marked Hired, a recruiter clicks "Add to Rippling" to create the employee record from the latest offer, and an admin can switch on automatic pushes once one candidate has been pushed manually. You choose which fields sync, such as department, job title and work location. What Rippling does next, such as device orders or payroll setup, is configured in Rippling, not Ashby.

**Best for:** Tech companies that run IT and HR in Rippling and want the hire-to-employee-record step to be one click or fully automatic.

### 8. Workday

Ashby's Workday integration is described on its directory page as API-based, with a flexible, two-way sync. Requisitions flow from Workday into Ashby, with positions mapped to openings, and hired candidates are pushed from the candidate profile to Workday once marked Hired. A Workday admin then completes the hire in Workday, so the handoff is not fully hands-off.

**Best for:** Larger organisations using Workday as their HRIS that chose Ashby for its modern recruiting experience and want headcount and pipeline kept in step.

## Communication and collaboration integrations

### 9. Slack

Per Ashby's documentation, the Slack integration delivers Ashby notifications as messages from the Ashby bot, creates private Slack channels for interviews, sends interviewer reminders and delivers scheduled alerts and dashboards. Users can reply to certain note notifications from Slack. A Slack admin has to enable it, individual notifications are off by default, and Ashby says the integration is included with your subscription at no extra charge.

**Best for:** Any Ashby team that uses Slack. It is lightweight, and it removes the "let me check Ashby" delay when hiring managers want a status update.

### 10. Zoom

Ashby's Zoom integration adds a Zoom link when you schedule an interview in Ashby. Ashby can pick the Zoom host from the interviewer automatically or you can choose one, and meetings are password protected by default, with a passcode or waiting room. Ashby's Zoom documentation does not describe recordings being attached to the candidate record, so treat that as unconfirmed; transcripts and recordings are a job for Ashby's own AI Notetaker, which is a separate feature.

**Best for:** Teams that run video interviews and want links created automatically instead of pasted into invites.

## How Ashby integrations connect

Ashby says it offers more than 250 out-of-the-box integrations, plus an open API and a partner marketplace. Its directory groups them into assessments, candidate experience, e-signature, external workflows, job boards, platform, post-hire, sourcing and video interviewing. The directory loads with JavaScript, so most listings are not visible in search results. Open it in a browser to see the full list.

Ashby names three featured integrations. Workday is "API-based to allow for a flexible, bi-directional sync", Zapier reaches thousands of other apps, and Slack connects pipeline alerts.

One third-party guide says the Workday sync is available only on Ashby's Enterprise plan, and that LinkedIn Recruiter has no direct native connection and works through Ashby's outreach features plus an automation tool. We could not confirm either on Ashby's own pages, so ask Ashby whether an integration is included on your plan before you plan around it.

## What to check before you connect an Ashby integration

Our November 2026 read of Ashby's and its partners' documentation turned up the same pattern: the connector exists, but the details decide whether it saves time. Check these before you sign a contract.

| Check | What to ask | Why it matters |
|---|---|---|
| Direction of sync | Does data flow one way or both? Rippling is one-way; hireEZ and Workday are two-way. | A one-way push means edits in the destination never return to Ashby. |
| Field mapping | Which Ashby fields map to which fields in the other tool, and can you choose? | Unmapped fields turn into manual re-entry at the handoff. |
| Where the data lives | Where is the full result stored? HackerRank reports stay on HackerRank. | You need a login there, and retention follows that vendor's rules. |
| Lag and triggers | Is the sync instant, scheduled or manual? CodeSignal can take up to four hours. | Slow status updates stall offers. |
| Admin access | Who must enable it? Rippling needs a Rippling admin, Zoom a Zoom admin, Checkr admins on both sides. | The person buying the tool is often not the person who can switch it on. |
| Cost at your volume | Does the partner charge per test, per check or per seat? | Slack is included with Ashby, but assessments and background checks are billed by the vendor. |

Two habits help. First, run the integration on one live role before rolling it out, and compare the record in both systems. Second, write down who owns the data when you leave: if you later move off Ashby, the history lives partly in the partner's system. Our guide to [improving your hiring process](/blog/how-to-improve-recruitment-process) covers how to measure whether an added tool is cutting time to hire rather than just adding a step.

## Add Zliptal to your Ashby stack

Ashby gives you a modern ATS with strong analytics and structured workflows. Zliptal gives you AI screening that scores every applicant before they enter that workflow. Together, you start from a ranked shortlist instead of an unfiltered applicant pool.

[Create your Zliptal workspace](/sign-up) and run it alongside Ashby.

## Frequently asked questions

### Does Ashby have built-in AI screening?

Yes. Ashby's AI-Assisted Application Review checks each resume against criteria you set and returns meets, does not meet or undecided for each one, with reasoning you can expand. Ashby's documentation says there is no overall AI score; you can sort applicants by the percentage of criteria they meet, and a person makes every decision. Ashby added an AI Interviewer on November 17, 2026. If you want a ranked shortlist with a score and written reasoning for every applicant, that is where a tool like Zliptal fits.

### How many integrations does Ashby have?

Ashby's integrations directory states 250+ integrations (checked November 2026), fewer than Greenhouse, which states more than 400. Ashby's API-first design lets you build what is missing. For most teams, the key categories of sourcing, assessment, background checks, HRIS and communication are covered. If you need a niche tool, check whether it supports Ashby's API or can connect through an automation tool such as Zapier.

### What is the best Ashby integration for a startup?

It depends on the bottleneck. For hiring engineers, HackerRank or CodeSignal for assessment and Checkr for background checks cover most needs. For outbound sourcing, hireEZ. For hand-off to HR, Rippling if you run it, otherwise Workday. For too many applicants and not enough signal, Zliptal.

### Can I use Zliptal instead of Ashby?

Yes. Zliptal is a standalone AI-native ATS with pipeline management, a careers page, team collaboration and analytics. If you want AI screening built into the ATS rather than bolted on, Zliptal can be your primary hiring tool. Our [Ashby alternatives](/blog/ashby-alternatives) guide compares it with eight other options. [Get started →](/sign-up)

### Can you connect Ashby to a tool that is not in its directory?

Yes, in two ways. Ashby has an open API for custom work, and automation tools such as Zapier connect it to thousands of other apps without code.

### Does Ashby have an open API?

Yes. Ashby's integrations page describes an open API and a developer programme for partners, and its documentation covers API keys and permissions. If a tool is not in the directory, the API or an automation tool such as Zapier can connect it.

### Does Ashby integrate with Workday?

Yes. Ashby describes its Workday integration as API-based with a flexible, two-way sync. Rippling, by contrast, is a one-way push in our reading of Ashby's documentation. Confirm which plan includes the Workday connection before you plan around it, since third-party guides say it needs Ashby's top plan and we could not confirm that on Ashby's own pages.
