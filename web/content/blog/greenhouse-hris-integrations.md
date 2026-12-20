---
title: 'Greenhouse HRIS integrations: what syncs and how it works'
metaTitle: 'Greenhouse HRIS integrations: how they work'
description: 'Which HRIS tools connect to Greenhouse, what data syncs when you hire, how BambooHR, HiBob, Personio and Paylocity work, and what to do if yours is missing.'
date: '2026-12-20'
author: 'Sayandeep Das'
category: 'Integrations'
featured: false
keywords:
  - 'greenhouse hris integrations'
  - 'greenhouse hris'
  - 'greenhouse bamboohr integration'
  - 'greenhouse workday integration'
  - 'greenhouse onboarding'
  - 'greenhouse integrations'
takeaways:
  - 'A Greenhouse HRIS integration sends a new hire from Greenhouse to your HR system when a candidate is marked as hired. It runs one way, and a person usually triggers or completes it.'
  - 'Greenhouse lists 34 integrations in its HRIS directory category, including BambooHR, HiBob, Personio, Paylocity, Namely, TriNet and UKG. Workday connects through its own Hire Link and HRIS Link.'
  - 'Most failed syncs come from small things: a department name that does not match exactly, a missing email on the candidate, or a hire that nobody finished in the HRIS.'
  - 'If your HRIS is not listed, the Candidate has been hired webhook gives you everything needed to build the sync yourself.'
---

Greenhouse sends a new hire's details to your HRIS when a candidate is marked as hired. That is the whole job of Greenhouse HRIS integrations: nobody re-types names, start dates and job titles into a second system. It runs in one direction, from Greenhouse to the HRIS, and in most setups a person has to trigger it or finish it.

Greenhouse's partner directory lists 34 integrations in its HRIS category, from BambooHR, HiBob and Personio to Paylocity, UKG and TriNet. Which one works for you depends on your HR system, how it connects and who has to click what. This guide covers what syncs, how the main connectors behave, what breaks them and what to do if your HRIS is not on the list. Everything here comes from Greenhouse's support center and developer docs, read on 20 December 2026.

## What Greenhouse HRIS integrations do

The pattern is the same across almost every connector:

- **Trigger:** a candidate is marked as hired. Accepting an offer moves them there.
- **Result:** an employee record, or a pending hire, is created in the HRIS.
- **Direction:** Greenhouse to the HRIS. For BambooHR and Personio, nothing is written back to Greenhouse.
- **Exceptions:** HiBob can also send open positions from HiBob into Greenhouse, and Workday's HRIS Link brings jobs in from Workday.

It hands over identity and job data so HR can start. It does not move interview feedback or scorecards, and none of the vendor articles we read say it does.

## Which HRIS tools integrate with Greenhouse

Greenhouse lists HRIS and onboarding connectors in two places: its partner directory and its support center. The table covers the five we could check in detail.

| HRIS | How it connects | What triggers it | Worth knowing |
|---|---|---|---|
| BambooHR | Native, set up inside Greenhouse with an API key | You mark the candidate as hired and set Export to BambooHR to Yes | One way, no bulk export, available on Core, Plus and Pro |
| HiBob | Partner-built, uses a Greenhouse webhook | Marking a candidate as hired creates a pending hire | Someone must complete the hire in Bob. Positions can sync back into Greenhouse |
| Personio | Partner-built, set up from Personio's marketplace plus a webhook | The Candidate has been hired webhook | Creates an employee record and writes nothing back |
| Paylocity | Webhook, after you buy the integration from Paylocity | The Candidate has been hired webhook | Sends into Paylocity's Onboarding module and needs a separate Paylocity agreement |
| Workday | Hire Link for Workday (hires out) and HRIS Link (jobs in) | Marking a candidate as hired | Hire Link was described as beta and enabled through your account manager when we checked in November 2026 |

The directory and support center also list Namely, TriNet, Zenefits, Justworks, UKG Pro, UKG Ready, Deel, Remote, GoCo, Cezanne HR, Humaans, Rippling, Darwinbox, Sage People, PeopleHR and Paychex. We have not read each of those articles in full, so confirm the fields and the trigger with the vendor before you commit.

Gusto, ADP, SAP SuccessFactors, Oracle, Paycor and Paycom do not appear in the HRIS category of Greenhouse's directory. Some third-party roundups list Gusto as integrated, but we could not find it in Greenhouse's own listing. For SuccessFactors, our guide to [SAP SuccessFactors integrations](/blog/tools-that-integrate-with-sap-successfactors) covers the options.

## How the BambooHR integration works

BambooHR is the connector most teams ask about, and it is the most manual of the four. Here is the flow:

1. Under Integrations in Greenhouse, connect BambooHR and paste in your BambooHR API key and subdomain. You need Site Admin rights, or Job Admin rights that include offers.
2. When the candidate accepts, open their offer and click **Mark Candidate as Hired**.
3. In the offer details panel, set **Export to BambooHR?** to **Yes**.
4. The record appears in BambooHR.

Step 3 is easy to forget. If it is left on No, nothing is sent, and the integration cannot export in bulk to catch up later.

**These fields are always sent:**

- First and last name
- Personal and work email
- Work, home and mobile phone
- Start date
- Job title, department and office
- Offer employment type
- Resume, cover letter and offer letter, if they were uploaded

You can add four optional values through custom fields: starting salary, date of birth, hourly rate and contract value. Each one needs its exact key (`starting_salary`, `date_of_birth`, `hourly_rate` or `contract_value`). Greenhouse says nothing else can be exported.

Two matching rules cause most of the errors. Department and office only export if the value is spelled exactly like the one in BambooHR, and a job title only exports if it already exists there. Fix those in BambooHR before your first hire.

## How the webhook connectors work

HiBob, Personio and Paylocity all run on the same Greenhouse feature, a webhook that fires when a candidate is hired. You create it under Settings, then Dev Center, then Web Hooks, and set the event to **Candidate has been hired**.

Each webhook has a name, an https endpoint and a secret key. Greenhouse pings the endpoint when you save it, and if the ping fails the webhook is created switched off. If a delivery fails later, Greenhouse retries up to seven times over about 15 hours. Each request carries a signature so the receiver can check it came from Greenhouse.

Each vendor adds its own quirks:

- **HiBob:** the hire creates a pending record. Details are not pushed into Bob until someone clicks the email or in-app notification to complete the hiring process. If that never happens, the employee never appears.
- **Personio:** you need Dev Center permissions in Greenhouse, and the candidate must have a first name, last name and email. Job Department maps to Department, Job Workplace to Workplace, the offer start date to Hire Date and Job Name to Position. You can add more mappings.
- **Paylocity:** you buy the Greenhouse integration in Paylocity's marketplace and sign an integration agreement first. Paylocity then gives you the endpoint, secret and credentials.

## What data moves, and what stays behind

Default mappings, as Greenhouse documents them:

| Data | BambooHR | HiBob | Personio | Paylocity |
|---|---|---|---|---|
| Name and email | Yes | Yes | Yes | Yes |
| Phone | Yes | Yes | Not listed | Mobile only |
| Start date | Yes | Yes | Yes | Yes |
| Job title | Yes | Yes | Yes | Not listed |
| Department | Yes | Yes | Yes | Not listed |
| Office or location | Yes | Yes | Yes | Not listed |
| Employment type | Yes | Yes | Not listed | Not listed |
| Documents | Yes, if uploaded | Yes | Not listed | Not listed |

"Not listed" means the support article does not list it, not that it cannot be added. None of the four sends interview notes or scorecards back and forth, so assume they stay in Greenhouse.

## Building your own sync

If your HRIS is not listed, the same hire event is available to you. The `hire_candidate` webhook sends the candidate's name, phone numbers, emails and addresses, the job with its departments and offices, the offer start date and the opening ID. Greenhouse describes the opening ID as an external ID that may be defined for an HRIS system, which makes it the natural key for matching a hire to a position.

A few things make a custom sync safer:

- Check the signature on every request, and return a 200 quickly so Greenhouse does not retry.
- Use the `Greenhouse-Event-ID` header to ignore duplicates, because retries can deliver the same event twice.
- Listen for `unhire_candidate` as well, so you can undo a hire that was reversed.
- Build on Harvest v3. Greenhouse scheduled the removal of Harvest v1 and v2 for 31 August 2026. We have not reviewed the v3 docs, so read them before you start.

Another route is a unified API. Kombo and Merge both appear in Greenhouse's directory, and each connects to many HR systems through one integration. We have not tested either, so check what they cost and which of your HR systems they support.

## Where Greenhouse Onboarding fits

Greenhouse Onboarding is a separate product, not an HRIS. When a candidate accepts an offer it starts an onboarding workflow and alerts people such as IT, payroll and the hiring manager. Greenhouse describes it as syncing information from Recruiting to Onboarding and to your HRIS.

It covers the stretch between the offer and the first day. Employee records, payroll and time off still live in your HRIS. Greenhouse does not publish a price for Onboarding.

## What to check before you choose

Run through these before you pick an HRIS integration or switch systems:

1. **Does it create a full record or a pending one?** HiBob creates a pending hire that someone has to finish.
2. **Who has to click?** BambooHR needs Export to BambooHR set to Yes on every hire.
3. **Do your values match?** Departments, offices and job titles need to line up between the two systems.
4. **Is there an extra purchase?** Paylocity requires its own integration agreement. BambooHR's directory entry shows no partner implementation fee.
5. **What Greenhouse plan do you need?** BambooHR works on Core, Plus and Pro. For the others the plan is not stated, and Greenhouse publishes no prices, so ask. Our [Greenhouse pricing guide](/blog/greenhouse-pricing) explains what is known.
6. **Do you need data to come back?** Most connectors only push hires out. Positions flowing back is the exception.

## Frequently asked questions

### Does Greenhouse integrate with Workday?

Yes. Greenhouse describes two Workday connections: Hire Link for Workday, which exports a hired candidate to create a pre-hire profile, and HRIS Link, which imports jobs created or updated in Workday. When we checked in November 2026, Hire Link was described as beta and enabled through your account manager.

### Is the Greenhouse HRIS integration two-way?

Mostly no. BambooHR and Personio only receive data from Greenhouse. HiBob is the closest to two-way, because it also sends positions from Bob into Greenhouse through its Workforce Planning module, and Workday's HRIS Link imports jobs.

### What triggers the sync?

A hire. For webhook connectors it is the Candidate has been hired event. For BambooHR, you also have to set Export to BambooHR to Yes when you mark the candidate as hired.

### Does Greenhouse have its own HRIS?

No. Greenhouse covers recruiting and, as a separate product, onboarding. It sends hire data to an HRIS that you run.

### What if my HRIS is not on the list?

Build the sync with the Candidate has been hired webhook, or use a unified API such as Kombo or Merge. Ask Greenhouse first, because some connectors are not in the public directory.

### Does a Greenhouse HRIS integration cost extra?

It depends on the vendor. BambooHR's directory entry shows no partner implementation fee, and Paylocity needs a separate purchase and agreement. Greenhouse does not publish pricing, so ask about plan requirements.

## Related reading

- [Tools that integrate with Greenhouse](/blog/tools-that-integrate-with-greenhouse)
- [Tools that integrate with BambooHR](/blog/tools-that-integrate-with-bamboohr)
- [Greenhouse pricing](/blog/greenhouse-pricing)
- [Greenhouse alternatives](/blog/greenhouse-alternatives)
- [SAP SuccessFactors integrations](/blog/tools-that-integrate-with-sap-successfactors)
