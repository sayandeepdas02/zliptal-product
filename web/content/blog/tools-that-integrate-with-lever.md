---
title: 'Lever integrations: 9 tools worth connecting first'
metaTitle: 'Lever integrations: 9 tools worth connecting'
description: 'Lever integrations explained: native, marketplace and API connections, plus 9 tools across sourcing, scheduling, assessment and background checks.'
date: '2026-09-24'
updated: '2026-12-21'
author: 'Sayandeep Das'
category: 'Integrations'
featured: false
keywords:
  - 'lever integrations'
  - 'tools that integrate with lever'
  - 'lever marketplace'
  - 'lever ats integrations'
  - 'lever api'
takeaways:
  - "Lever says it connects with hundreds of tools but publishes no total. Directory sites quote 300+, which we could not confirm on Lever's own pages (checked November 2026)."
  - 'Prefer integrations that write back to the Lever record; a tool you have to check in a separate dashboard defeats the purpose.'
  - "Lever now screens applicants itself: its AI-Powered Screening shows a percentage fit and a written justification, so add outside screening only if it works differently."
  - "Lever's REST API and signed webhooks are what automation tools build on, but only a Super Admin can set up webhooks and the API allows about 10 requests a second."
  - 'Zliptal connects to Lever through signed webhooks and an automation tool, not a native app.'
---

A **Lever integration** is a connection between Lever, the recruiting platform owned by Employ, and another tool that exchanges candidate, job or hire data, either as a partner listed in Lever's marketplace or through Lever's REST API and webhooks. Lever's website says it connects with hundreds of tools, but it does not publish an exact count.

Lever is a recruiting-focused ATS and CRM that handles pipeline management, scheduling and candidate nurturing. Its strength is the candidate relationship layer, tracking touchpoints across time rather than a single application. But no ATS does everything, so teams add specialised tools at each stage of the funnel. This guide covers nine Lever integrations across five categories, chosen for the depth of the connection and the problem it solves. On Greenhouse or Ashby instead? See our [Greenhouse integrations](/blog/tools-that-integrate-with-greenhouse) and [Ashby integrations](/blog/tools-that-integrate-with-ashby) guides.

## Lever integrations at a glance

| Tool | Category | Best for | Data flow |
|---|---|---|---|
| Zliptal | Sourcing and AI screening | Scoring applicants on your own careers page before Lever | Webhook out, then automation into Lever |
| Gem | Sourcing | High-volume outbound sourcing on LinkedIn | Ask about sync timing |
| LinkedIn Recruiter System Connect | Sourcing | Teams with Recruiter seats | Candidate data synced both ways |
| GoodTime | Scheduling | Multi-round and panel interviews | Plans in, events back |
| TestGorilla | Assessment | Skills tests for non-traditional candidates | Invites out, scores back |
| CoderPad | Assessment | Live coding interviews | Ask what is written back |
| Checkr | Background checks | Checks started and read inside Lever | Orders out, results back |
| Sterling (a First Advantage company) | Background checks | Regulated-industry screening | Orders out, results back |
| Zapier and other automation tools | Automation | Connecting tools with no native integration | Through Lever's API and webhooks |

## How Lever integrations work

Lever integrations connect through its REST API and a partner ecosystem. Lever's API documentation describes an API at api.lever.co, with API keys for your own scripts and OAuth for partner integrations that are registered with Lever. Webhooks send a JSON payload to a secure URL you configure per event, signed so you can verify it, and Lever retries up to five times if your server does not return a success code. Only Super Admins can configure webhooks, and the default limit is 10 requests a second per API key.

Most connectors fall into two patterns:

1. **Bidirectional sync.** Candidate data flows both ways: a sourcing tool pushes candidates into Lever, and stage changes in Lever trigger actions in the connected tool. This is the strongest integration pattern.
2. **One-way push.** Data flows from the external tool into Lever (or the reverse) but not back. This is common for tools that read availability or send results but do not write pipeline updates.

The best Lever integrations reduce tab-switching without creating data silos. Lever should remain the single view of every candidate's status, with external tools feeding into it, not around it.

## Sourcing and candidate discovery

### 1. Zliptal

Zliptal is an AI-native hiring platform that scores every applicant against your job requirements on arrival. Lever has AI screening of its own. Its AI-Powered Screening page shows each applicant with a percentage fit, a label such as Strong Fit, and an AI justification that explains the result. Zliptal works before Lever instead: candidates apply on Zliptal's careers page and are scored, summarised and ranked there, and only the shortlist moves on to Lever.

**How it connects:** There is no native Lever integration yet. Zliptal runs its own pipeline and careers page, and sends signed webhooks (an HMAC signature in the request header) for events such as a candidate being shortlisted, changing stage or being hired. Route those events into Lever with an automation tool such as Zapier or Make, or a short script against Lever's API, and your shortlist reaches Lever without anyone rereading resumes. Lever stays the pipeline owner; Zliptal handles the screening work.

**Why it fits Lever teams:**
- Lever's strength is nurturing relationships over time; Zliptal keeps the first-pass triage out of it, with strengths and concerns written up for every applicant
- Custom application questions and a careers page are included, so there is one fewer tool to run
- Every plan includes unlimited team members, so small teams can add screening without paying per seat

**Pricing:** Starts at {{price:pro:monthly}}/month. [Get started with Zliptal →](/sign-up)

### 2. Gem

Gem is a sourcing and outreach platform that layers on top of LinkedIn and email, and Lever's marketplace lists it under Sourcing (checked November 2026). The point of the integration is to keep outreach history with the candidate once a sourced person enters the pipeline. Ask how often it syncs: Gem's own help center says some Greenhouse data syncs hourly rather than instantly, and the same question applies here.

**Best for:** Teams doing high-volume outbound sourcing on LinkedIn who want all touchpoints visible in Lever.

### 3. LinkedIn Recruiter System Connect

LinkedIn lists Recruiter System Connect (RSC) as available to Lever customers, describing it as a way to sync candidate data across your ATS and LinkedIn Recruiter. LinkedIn also lists RSC+ for its Hiring Assistant, which connects LinkedIn hiring projects to ATS requisitions, and ATS-enabled reporting, which brings hiring outcomes into LinkedIn and needs RSC switched on. LinkedIn is one of the preferred partners shown on Lever's marketplace page.

**Best for:** Teams with LinkedIn Recruiter seats who want sourcing activity and hiring outcomes tied back to Lever.

## Scheduling and interviews

### 4. GoodTime

GoodTime automates complex interview scheduling: panel interviews, multi-day onsites and interviewer load balancing. It appears in Lever's marketplace (checked November 2026). Ask how interview plans reach GoodTime and how booked slots return to the candidate record.

**Best for:** Teams with multi-round interview processes and panel interviews where scheduling coordination is a bottleneck.

## Assessment and screening

### 5. TestGorilla

TestGorilla provides pre-employment assessments across cognitive ability, personality, language and role-specific skills. Its ATS integrations page lists Lever among its plug-and-play connections, and says that once connected you can send assessments from the ATS, track who has finished and see scores on the candidate record.

**Best for:** Teams that want skills-based screening before the interview stage, especially for roles where traditional resume signals are weak, such as career changers and self-taught candidates.

### 6. CoderPad

CoderPad provides collaborative coding environments for technical interviews: live pair programming with a shared editor and test runner. It is listed under Assessments in Lever's marketplace (checked November 2026). Before you buy, ask exactly what is written back to Lever, such as a link, a score or a session summary.

**Best for:** Engineering teams that conduct live coding interviews and want the session tied to the Lever pipeline.

## Background checks

### 7. Checkr

Checkr provides API-driven background checks. Checkr's partner page for Lever says businesses can start checks and read results without leaving Lever. Lever's marketplace lists Checkr under Background Checks.

**Best for:** Fast-moving teams that want background checks started at the offer stage without leaving Lever.

### 8. Sterling

Lever's help center carries setup articles for Sterling integrations, and Lever's marketplace lists First Advantage, which completed its acquisition of Sterling on October 31, 2024. If you are buying screening today, ask which product and contract the Lever connector sits under.

**Best for:** Organisations in regulated industries that need audit-ready screening and may already use First Advantage.

## Analytics and automation

### 9. Zapier and other automation tools

Zapier says it connects to 10,000+ apps (its homepage, checked November 2026). What you can do depends on the Lever triggers and actions the automation tool offers, so check them before you plan a workflow. Common patterns: post a message when an offer is accepted, add new hires to an onboarding checklist, or update a headcount tracker. For anything more, a short script against Lever's API and webhooks works.

**Best for:** Teams that need Lever connected to tools without native integrations, or that want custom automations without much engineering.

## What Lever's marketplace lists beyond these nine

Lever's partner marketplace is a browse page with no total count. When we read it in December 2026 it listed well over 100 providers, split into Technology and HR Services, with 27 categories: AI tools, analytics and automation, app connectors, assessments, background checks and I-9s, calendars and scheduling, communication, diversity and inclusion, e-signature, employer branding, HCM, HRIS and payroll, identity verification, job boards, onboarding, reference checks, resume screening, sourcing, video interviews and more.

Each listing carries a "Preferred" or "Integrated" badge, and Lever does not say what separates them. The Preferred partners we saw were ADP, BambooHR, DISA Global Solutions, Endorsed, Indeed, Justworks, LinkedIn and Verified First. Beyond our nine, the listings include HRIS and payroll tools (Gusto, Deel, HiBob, SAP SuccessFactors), job boards (Indeed, Handshake, Appcast), interview-notes tools (Metaview, BrightHire) and DocuSign for offers.

This fills gaps that other guides to Lever integrations skip. Several list only sourcing and scheduling tools and say nothing about HRIS, onboarding or e-signature, which are the connections you need on day one of a hire.

## How to choose the right Lever integrations

Three questions to guide your stack:

1. **Where are your recruiters spending time on work a tool could handle?** If they spend two hours a day reading applications, a screening tool pays for itself quickly. If scheduling is the bottleneck, start there.
2. **Does the integration write back to Lever?** The best integrations enrich the Lever record. A tool that requires you to check a separate dashboard defeats the purpose.
3. **Does it overlap with something Lever already does?** Lever has native scheduling, email sequences, reporting and AI screening. Only add external tools when they are meaningfully better than the native feature.

## What to check before you connect

Lever's marketplace page lists providers without prices or a total, so the due diligence falls to you. Use this list.

| Check | What to ask | Why it matters |
|---|---|---|
| Direction of sync | Does the tool only read from Lever, or write stage, notes and results back? | One-way tools leave Lever out of date. |
| Field mapping | Which fields map, and do custom fields and tags survive? | Gaps become manual re-entry. |
| Who owns the data | Where does the assessment, check or outreach history live? | You will need access to that record later. |
| Who can set it up | Do you need a Super Admin? | Lever limits webhook setup to Super Admins. |
| Volume | At your applicant volume, will the API rate limit or a per-test price bite? | The default limit is about 10 requests a second, with bursts of 20. |
| Cost | Is it priced per test, per check, per user or by candidates a year? | Partner pricing is not on Lever's marketplace page. |

Run a pilot on one requisition before you roll out. Our guide to [improving your hiring process](/blog/how-to-improve-recruitment-process) explains how to measure whether an added tool shortens time to hire.

## Start with sourcing: add Zliptal

Most Lever teams have good pipeline management and scheduling. If the pressure is at the top, with too many applicants and not enough signal on who to talk to first, Zliptal takes the first pass: every candidate is scored, with the reasoning written up, before they enter your Lever pipeline.

[Create your Zliptal workspace](/sign-up) and run it alongside Lever.

## Frequently asked questions

### How many integrations does Lever support?

Lever's website says it connects with hundreds of tools and gives no exact count. Its marketplace listed well over 100 providers in December 2026, in categories from sourcing and assessments to background checks, HRIS and job boards. Third-party pages quote anything from 70+ to 300+, so treat any single number with care. The depth varies: some connectors are full bidirectional syncs, others are lightweight one-way transfers.

### Can I use Zliptal as my ATS and replace Lever?

Yes. Zliptal includes full pipeline management, a careers page, team collaboration and analytics. If Lever's pricing is too high for your team's size, Zliptal covers the full workflow from {{price:pro:monthly}}/month. For more options, see the [best applicant tracking systems for small businesses](/blog/best-applicant-tracking-systems).

### What does it cost to add integrations to Lever?

Lever's marketplace page shows no prices, so ask each partner. Assessments and background checks are usually billed by the vendor per test or per check, and automation tools have their own plans. Lever's API and webhooks let you build connections yourself with engineering time. AI screening is a separate purchase: [Zliptal](/sign-up) starts at {{price:pro:monthly}}/month.
