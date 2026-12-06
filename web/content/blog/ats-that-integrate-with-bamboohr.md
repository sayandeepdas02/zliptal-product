---
title: 'ATS platforms that integrate with BambooHR: native connectors compared'
metaTitle: 'ATS that integrates with BambooHR: 8 compared'
description: 'Which ATS integrates with BambooHR? Greenhouse, Lever, Ashby, Workable, Breezy HR, Jobvite and Zliptal compared on connector type, fields and triggers.'
date: '2026-12-11'
author: 'Sayandeep Das'
category: 'Integrations'
featured: false
keywords:
  - 'ats that integrates with bamboohr'
  - 'which applicant tracking systems integrate best with bamboohr'
  - 'bamboohr ats integration'
  - 'bamboohr applicant tracking integration'
  - 'ats bamboohr sync'
takeaways:
  - 'Greenhouse, Lever, Ashby, Workable, Breezy HR and Jobvite all have a native BambooHR connector. Each one creates a BambooHR employee record when a candidate is hired; none of them sends applicants into BambooHR.'
  - 'The connectors differ in the details that cause errors: Ashby, Workable and Breezy HR can export automatically, while Greenhouse exports one hired candidate at a time and has no bulk export.'
  - 'Most failed syncs come from field mismatches. Greenhouse and Workable both need job titles, departments and locations to match the values already set up in BambooHR.'
  - "BambooHR's own ATS caps open jobs at 5, 25 or 50 by plan and has no AI screening for hiring, which is why growing teams add a separate ATS."
  - 'Zliptal has no native BambooHR connector. Its signed webhooks send each hire to BambooHR through an automation tool such as Zapier or Make.'
---

An **ATS that integrates with BambooHR** sends a hired candidate's details into BambooHR as a new employee record, so nobody retypes names, start dates and salaries. Greenhouse, Lever, Ashby, Workable, Breezy HR and Jobvite all have native BambooHR connectors. Others, including Zliptal, connect through webhooks and an automation tool.

**The short answer:** if you want hires to reach BambooHR automatically with no setup beyond an API key, **Ashby**, **Workable** or **Breezy HR** fit, since all three can export on the hired stage without a click. If you run structured hiring at volume, **Greenhouse** works but exports one candidate at a time. If you just want a better ATS than BambooHR's built-in module and can set up one automation, **Zliptal** scores every applicant and hands hires over by webhook.

This guide compares each connector on how it is triggered, what it carries and what breaks it. We make Zliptal, which is on the list. Everything about the other tools comes from their own help centers and BambooHR's marketplace listings, read in December 2026. For the wider BambooHR ecosystem (assessments, background checks, scheduling), see our [BambooHR integrations guide](/blog/tools-that-integrate-with-bamboohr).

## ATS platforms that integrate with BambooHR at a glance

Checked December 2026 on each vendor's help center or BambooHR's marketplace listing.

| ATS | Connector type | How export starts | Plan needed | Main caveat |
|---|---|---|---|---|
| Greenhouse | Native | Manual, per hired candidate | Core, Plus, Pro | No bulk export; titles must already exist in BambooHR |
| Lever | Native (built by Lever) | On hire | Not stated on listing | Listing last updated October 2019; confirm setup with Lever |
| Ashby | Native | Manual or auto-sync on Hired | Not stated in directory | One-way; extra fields need custom fields, not on Foundations |
| Workable | Native | Auto-export toggle, or manual | All plans | Custom field mapping only on Premier and Enterprise |
| Breezy HR | Native | Button, or a stage action | Business and Pro | Hire date is stamped at export |
| Jobvite | Native (listed by BambooHR) | On hire | Not stated on listing | Listing last updated November 2018 |
| Zliptal | Webhook plus automation tool | On hire, via your automation | Pro or Max | No native connector; you build one automation |
| BambooHR ATS | Built in | No export needed | Every plan | 5, 25 or 50 open jobs by plan; no AI for hiring |

## Which applicant tracking systems integrate best with BambooHR?

Ashby, Workable and Breezy HR integrate most smoothly with BambooHR, because each can export a hired candidate automatically when they reach the hired stage, and each lists the fields it sends. Greenhouse integrates reliably but exports one candidate at a time. Lever and Jobvite have native connectors whose BambooHR listings are several years old, so confirm current setup with the vendor.

"Best" depends on what you need beyond the handoff. Every connector here is one-way at the moment of hire (Jobvite also receives a daily list of active employees back). None of them pushes applicants into BambooHR's own recruiting module, and none replaces an onboarding tool. Pick the ATS for how you hire, then check that its connector carries the fields your payroll and onboarding depend on.

## How an ATS that integrates with BambooHR works

The pattern is the same across vendors, with small differences in who clicks what.

1. **You connect the accounts.** An admin in the ATS enters your BambooHR subdomain (the first part of your BambooHR address), and for some tools an API key from a BambooHR user with permission to add employees.
2. **A candidate is marked hired.** Usually after an offer is accepted.
3. **The ATS creates an employee in BambooHR.** Either automatically or when someone clicks an export button.
4. **BambooHR takes over.** Onboarding, payroll and time off run from the employee record.

What varies is the trigger (automatic or manual), the fields carried, whether documents such as the resume and signed offer letter travel too, and how strictly values like department and job title must match.

## Native connectors, one by one

### 1. Greenhouse

Greenhouse's support center describes a per-candidate export. You mark the candidate as hired, set "Export to BambooHR?" to Yes in the offer details and save. It says plainly that bulk export to BambooHR isn't possible.

**What it carries:** first and last name, personal and work email, work, home and mobile phone, start date, job title, department, office, offer employment type, and the uploaded resume, cover letter and offer letter. Optional custom fields can add starting salary, date of birth, hourly rate and contract value; no other data can be exported.

**Setup:** in BambooHR, create a custom access level with permission to add employees and edit the personal fields and documents you export, then a shared API user with that level. Greenhouse users connect with the API key and subdomain. Users need Site Admin or Job Admin permissions in Greenhouse.

**Watch for:** job titles export only if they already exist in BambooHR, and departments and offices must match exactly. Greenhouse suggests setting up sub-departments as departments in BambooHR. If the API key's permissions change, regenerate the key and reconnect.

**Best for:** teams already on Greenhouse for structured hiring, at a hiring pace where one export per hire is no burden. More in our [Greenhouse integrations guide](/blog/tools-that-integrate-with-greenhouse).

### 2. Lever

BambooHR's marketplace lists Lever as an official partner, published by Lever. Once a candidate is hired in Lever, their information flows into BambooHR and populates a new employee profile.

**What it carries:** names (including preferred name), mobile phone, home email, job title, division, department, location, home address, hire date, employment status and its effective date, and compensation (pay type, pay rate, currency and the job information effective date). The listing says any available information on the Lever candidate, including offer, requisition and profile-form data, can be mapped.

**Watch for:** the listing was last updated in October 2019 and does not describe setup steps, so ask Lever how the connector is enabled today and whether export is automatic.

**Best for:** Lever customers who want compensation fields to reach BambooHR with the hire. Our [Lever integrations guide](/blog/tools-that-integrate-with-lever) covers the rest of its ecosystem.

### 3. Ashby

Ashby's integrations directory describes a one-way sync from Ashby to BambooHR. Once a candidate accepts an offer and is marked Hired, Ashby creates the employee record. You can push manually from the candidate profile or turn on auto-sync in Admin.

**What it carries:** name, email, phone, LinkedIn, salary and start date. Offer custom fields can add more, such as job title, department and stock options, mapped to BambooHR's Job Information or Employee Stock Options tables. Resume sync and offer-letter sync are optional and are switched on by choosing a BambooHR file category. Ashby's BambooHR docs note that custom fields are not available on the Foundations plan, so the extra fields need Plus or above.

**Setup:** an Ashby admin enters a BambooHR API key and subdomain under Admin, then Integrations, then BambooHR.

**Best for:** teams that want hires to reach BambooHR with no clicks and are happy to set up offer custom fields once. See our [Ashby integrations guide](/blog/tools-that-integrate-with-ashby).

### 4. Workable

Workable's help center lists the BambooHR integration on all plans. A Super Admin connects it by entering the BambooHR subdomain. An auto-export switch sends every candidate moved to a Hired stage; with it off, a button on the candidate exports them manually.

**What it carries:** personal email (required), photo, first and last name, job title, location, department and sub-department, phone, gender and ethnicity (EEO-enabled accounts only), resume, start or hire date, the signed offer letter PDF, salary and the requisition's hiring manager.

**Watch for:** only the salary amount travels, not currency or pay frequency. Departments, divisions, titles and locations must match BambooHR's values or they are dropped. The hiring manager only maps if an employee with the same name exists in BambooHR. Mapping extra fields, such as custom fields, needs Workable's help and is only on Premier and Enterprise. Signed offer letters land in BambooHR's Signed Documents folder, which some people may not be able to open.

**Best for:** teams that want automatic export on every plan. Price it with our [Workable pricing guide](/blog/workable-pricing).

### 5. Breezy HR

Breezy HR's help center says HRIS integrations are available on its Business and Pro plans. An admin connects BambooHR under Platform Integrations, then HRIS Connections, with the BambooHR subdomain and an account that can view and edit name fields.

**How export starts:** an "Add to BambooHR" button on the candidate profile, or a stage action that adds everyone who reaches a chosen stage, usually Hired.

**What it carries:** first and last name, email, phone, photo, EEO ethnicity and gender, department, position title, hire date, resume and offer documents. The hire date is stamped when the candidate is exported, so correct it in BambooHR if the start date differs.

**Best for:** small teams that want a stage-based automatic export from a flat-priced ATS.

### 6. Jobvite

BambooHR's own marketplace listing for Jobvite, last updated November 2018, describes new-hire data moving from Jobvite to BambooHR through Jobvite's API, with BambooHR sending a daily list of active employees back, and name and job title updates flowing from BambooHR to Jobvite.

**What it carries:** name, hire date, job title, home and work email, department, location, address, home phone, manager and ethnicity. BambooHR accepts one manager, so it takes the first one listed in Jobvite.

**Best for:** larger teams already on Jobvite. Because the listing is old, confirm the current version with Jobvite before you rely on it.

## Native connector or automation tool?

A native connector is built and supported by one of the two vendors. An automation tool, such as Zapier or Make, listens for an event in one product and calls the other's API. Here is the trade-off.

| Factor | Native connector | Automation tool (webhook in, BambooHR action out) |
|---|---|---|
| Setup | An API key and subdomain entered by an admin | One automation per event, which you build and test |
| Field mapping | Fixed by the vendor | You choose every field |
| Who fixes it when it breaks | The vendor's support | You, or whoever built the automation |
| Extra cost | Usually none | The automation tool's own plan |
| Custom fields | Limited (Greenhouse allows four; Workable only on Premier and Enterprise) | Any field BambooHR's API accepts |

If your ATS has a native connector, use it. Reach for an automation tool when the ATS has none, or when you need a field the native connector won't carry.

## Connecting by webhook instead

### 7. Zliptal

Zliptal is an AI applicant tracking system for startups and small teams that scores every applicant with written reasoning, at a flat {{price:pro:monthly}}/month with unlimited team members. It has no native BambooHR connector. Instead, it sends signed webhooks for events such as a candidate changing stage or being hired. Route the hired event into BambooHR with an automation tool such as Zapier or Make, or a short script against BambooHR's API, and the new employee appears without anyone retyping it.

**What it does before the hire:** every applicant is scored 0 to 10 against the job, with a summary, strengths and concerns, and the scores weight skills 35%, experience 20%, relevance 20%, location 10%, compensation 10% and education 5%. Pro includes 300 AI-screened applicants per billing period. Interviews book on Google Calendar and offers are accepted through a link.

**What it lacks:** interview kits, scorecards, approval workflows and offer e-signature, so the signed-document step that Workable and Greenhouse carry over doesn't exist here.

**Best for:** teams on BambooHR that want a ranked shortlist instead of BambooHR's unscored applicant list, and can set up one automation.

## BambooHR's own ATS: when it is enough

BambooHR includes applicant tracking on every plan, and for some teams that is the right answer. Its pricing page, checked November 2026, caps open jobs at 5 on Core, 25 on Pro and 50 on Elite. It includes offer letters with e-signatures and background checks, and posts jobs to Indeed, ZipRecruiter and LinkedIn. It lists AI for HR data questions but none for hiring, so applications are not scored or summarized.

Stay on it if you hire a few roles at a time, rarely get more applicants than you can read and value having one system. Add a separate ATS when you regularly hit the open-jobs cap, when applications pile up unread, or when you need structured interviews, sourcing or analytics. Our [guide to the best applicant tracking systems for small businesses](/blog/best-applicant-tracking-systems) compares the options.

## A field-mapping checklist you can copy

Most failed syncs are mismatched values, not broken connectors. Run this before your first export.

```text
BambooHR handoff checklist
[ ] Job titles in the ATS exist in BambooHR with identical spelling
[ ] Departments, divisions and locations match BambooHR's lists exactly
[ ] Sub-departments mapped (set up as departments in BambooHR if needed)
[ ] Start date source chosen: offer letter, requisition or hired-stage date
[ ] Salary: currency and pay frequency set in BambooHR (Workable sends amount only)
[ ] Hiring manager exists as a BambooHR employee with the same name
[ ] BambooHR user for the integration can add employees and edit the exported fields
[ ] Document folder chosen for resumes and signed offer letters
[ ] Decide: automatic export on Hired, or a manual click per hire
[ ] Test with one hire, then compare both records field by field
```

Do the test with a real hire, not a dummy record, if your payroll runs automatically from new employees. Delete nothing until you have compared the two records.

## Try Zliptal with BambooHR

If BambooHR's applicant list has become a pile nobody reads, Zliptal scores every applicant with the reasoning written out, then hands each hire to BambooHR through one automation. [Create your Zliptal workspace](/sign-up) and run it on your next role.

## Frequently asked questions

### Which ATS integrates best with BambooHR?

Ashby, Workable and Breezy HR integrate most smoothly, because each can export hired candidates automatically and documents the fields it sends. Greenhouse works well but exports one candidate at a time. Lever and Jobvite have native connectors with older BambooHR listings, so confirm the current setup with them.

### Does BambooHR have its own ATS?

Yes. Applicant tracking is included on every BambooHR plan, with job posting, offer letters with e-signatures and background checks. Its pricing page caps open jobs at 5, 25 or 50 by plan (checked November 2026), and it has no AI screening for hiring.

### Does Greenhouse integrate with BambooHR?

Yes, on the Core, Plus and Pro tiers. You export each hired candidate by setting "Export to BambooHR?" to Yes in the offer details. Bulk export isn't supported, and job titles, departments and offices must already match BambooHR's values.

### Can I connect an ATS to BambooHR with Zapier?

Yes, if the ATS can send an event when someone is hired. Zliptal, for example, sends a signed webhook on hire that an automation tool such as Zapier or Make can turn into a new BambooHR employee. Use a native connector instead when your ATS has one.

### Do ATS integrations send applicants into BambooHR?

Not the ones covered here. Each one sends a candidate to BambooHR once they are hired, as an employee record. Applicants stay in the ATS, which is why teams that switch ATS stop using BambooHR's recruiting module.
