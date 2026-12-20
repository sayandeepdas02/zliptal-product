---
title: 'Explainable AI hiring: what a good candidate score should show'
metaTitle: 'Explainable AI hiring: what a good score shows'
description: 'Explainable AI hiring means every candidate score shows its inputs, weights and reasons. See what a good score contains, and every weight behind ours.'
date: '2026-12-16'
author: 'Sayandeep Das'
category: 'Guides'
featured: false
keywords:
  - 'explainable ai hiring'
  - 'ai candidate scoring'
  - 'transparent ai screening'
  - 'ai applicant ranking how it works'
  - 'ai hiring transparency'
takeaways:
  - "Explainable AI hiring means a person can see what a candidate score was built from: the inputs, the weight of each, the written reasons and which parts a model produced."
  - "A good score has six parts: inputs, weights, reasons tied to the resume, uncertainty, a human override and an audit trail. If a vendor cannot show all six, treat the number as an opinion."
  - "Zliptal scores every applicant from 0 to 10 using fixed weights: skills 35%, experience 20%, relevance 20%, location 10%, compensation 10% and education 5%. Only the relevance dimension and the written reasoning come from a language model."
  - "Those weights are our choice and have not been validated against hiring outcomes, and location, compensation and education can disadvantage some candidates, so review them and keep a person in charge of every decision."
---

**Explainable AI hiring** means that when software scores or ranks a candidate, a human can see how the score was built: which inputs it used, how much each counted, and why. A score that arrives with no reasons is an opinion, and you cannot check an opinion, defend it to a candidate or correct it when it is wrong.

This guide sets out what a good candidate score should show, compares the main ways tools design scoring, and then publishes how ours works, line by line, including where it is weak. We make Zliptal, an applicant tracking system (ATS) that scores every applicant. Descriptions of other tools come from their own pages, checked in November 2026. This is general information, not legal advice; check with counsel for your situation.

## What is explainable AI hiring?

Explainable AI in hiring is scoring whose reasoning is visible to the recruiter, and ideally to the candidate. It does not mean the underlying model is simple. It means the system around the model exposes what went in, how it was weighed and what came out, so a person can test a result against the resume in front of them.

The opposite is a black-box match: a percentage or a rank with no breakdown. Black boxes are not always wrong. They are impossible to audit, and that is the problem when a hiring decision is challenged.

## The anatomy of a good candidate score

A good score has six parts. Use this table as a checklist for any vendor, including us.

| Part | What it shows | Question to ask a vendor |
|---|---|---|
| Inputs | Which facts about the candidate and the job were used | Which fields feed the score, and which are never used? |
| Weights | How much each input counts toward the total | Can I see the weights, and can I change them? |
| Reasons | Written strengths and concerns tied to the resume | Does each reason point to something the candidate wrote? |
| Uncertainty | Where data was missing and what the tool assumed | What happens to the score when a field is empty? |
| Override | A person can ignore, re-run or reverse the score | Can a human move any candidate regardless of score? |
| Audit trail | Model, prompt and version stored with each result | If I re-run a score next month, can I see what changed? |

Two of these get skipped most often. Uncertainty is rarely shown: when a resume has no salary or no location, tools quietly fill in a default, and that default moves the ranking. The audit trail matters because language models and prompts change, and a score you cannot reproduce is hard to defend.

## How scoring designs differ

Tools take three broad approaches, and each explains itself differently.

| Design | How it works | Strength | Weak spot |
|---|---|---|---|
| Criteria check, no number | The AI checks the application against criteria you write and cites evidence | Nothing to over-trust; very explainable | No ranking; more reading for you |
| Score against criteria you set | The AI rates the applicant against the job and a set of criteria, then gives a number | Fast to scan; tied to your criteria | The number can look more precise than it is |
| Fixed-weight score | Deterministic sub-scores plus an AI dimension, combined by published weights | You can recompute it by hand | The weights are the vendor's judgment |

Real tools sit at different points on this map. Ashby says its AI application review checks criteria with citations and never ranks applicants or gives them numerical ratings, and that a third-party auditor, FairNow, audits its screening. Breezy HR's Applicant Insights scores applicants from 0 to 10 against the job description and up to five criteria. Workable says it scores candidates on up to 14 job-specific criteria, normalised to a 0 to 100 scale, with the reasoning shown. Greenhouse's Talent Matching prioritises applicants against weighted criteria that recruiters set. Zliptal uses a fixed-weight score.

None of these is automatically the right choice. A criteria check is the most cautious. A fixed-weight score is the easiest to recompute. A score against your own criteria is the most flexible. Our guide to [AI resume screening](/blog/ai-resume-screening) covers how the underlying steps work and where they fail.

## How Zliptal scores an applicant

Zliptal screens every applicant in two stages. First, a resume parser turns the resume into structured fields: summary, years of experience, skills, education and work history. Then a scoring engine combines six sub-scores, each from 0 to 10, using fixed weights.

| Dimension | Weight | How it is calculated |
|---|---|---|
| Skills | 35% | Share of the job's required skills the candidate lists (80% of the sub-score) plus share of preferred skills (20%) |
| Experience | 20% | 10 if years of experience fit the range; scaled down if under the minimum; 8 if over the maximum |
| Relevance | 20% | A language model's 0 to 10 judgment of how relevant the candidate's actual experience is to this role |
| Location | 10% | 10 for remote roles or a matching location; 4 for a mismatch |
| Compensation | 10% | 10 if expected pay is at or under the top of the range; falls as the ask rises above it |
| Education | 5% | 10 if the candidate lists education when the job names a requirement; 5 if not |

The total is the weighted sum, rounded to one decimal place. Four of the six sub-scores are plain rules that anyone can recompute. The language model contributes the relevance score and the written summary, strengths and concerns. It does not set the weights and it does not produce the total.

### What the model sees

The model receives the job title, the required and preferred skills, the experience range and responsibilities, and the candidate's parsed summary, years of experience, skills and recent job titles and employers. The prompt tells it to ground everything in job-relevant qualifications and never to infer or use protected characteristics, and not to treat names or locations as proxies for them. The prompt that we send does not include the candidate's name.

### What we store for every score

Each result stores the 0 to 10 total, the six sub-scores, the summary, strengths and concerns, the model provider, the model name and a version label that combines the scoring version with the prompt version. A re-screen creates a new version and marks the previous one inactive, so the history is kept. Recruiters decide who moves to the next stage: the score sorts the list and does not reject anyone.

## A worked example, with illustrative numbers

The numbers below are illustrative, not a real candidate. The job is an on-site role in one city. It requires 4 skills, lists 2 preferred skills, wants 3 to 6 years of experience, and has a top salary of $100,000. The candidate lists 3 of the 4 required skills and neither preferred skill, has 4 years of experience, lives in another city, expects $110,000 and has a degree. The model rates relevance 8 out of 10.

| Dimension | Working | Sub-score | Weight | Points |
|---|---|---|---|---|
| Skills | 3/4 required = 0.75 x 0.8 = 0.6, plus 0 preferred, x 10 | 6.0 | 0.35 | 2.10 |
| Experience | 4 years is within 3 to 6 | 10.0 | 0.20 | 2.00 |
| Relevance | Model judgment | 8.0 | 0.20 | 1.60 |
| Location | Different city, not remote | 4.0 | 0.10 | 0.40 |
| Compensation | $110,000 is 10% over $100,000: 10 - (0.10 x 20) | 8.0 | 0.10 | 0.80 |
| Education | Degree listed | 10.0 | 0.05 | 0.50 |
| **Total** | | | | **7.40** |

Read it the way a recruiter would. The weakest line is location, and it costs 0.6 points against a local candidate (6 x 0.10). If this person would relocate, the score understates them, and the strengths and concerns text is where you would see that the role is on-site.

## Where our scoring is weak

Publishing weights only helps if we say where they fail. Five limits matter.

1. **The weights are our choice.** Skills 35% and education 5% are judgments, not results. We have not validated the weights against hiring outcomes, such as who performed well after being hired.
2. **Skill matching is literal.** Skills are compared as lowercase text, so a resume that says "JS" will not match a job that lists "JavaScript". The parser also uses an AI model, so a parsing error carries into the score.
3. **Location, compensation and education can disadvantage people.** A candidate who would relocate, who asks for more pay or who learned the work without a degree loses points on rules that may be unrelated to ability. These dimensions can also correlate with protected characteristics in ways the score cannot see. Check them against your role and consider whether they belong in your process.
4. **Missing data gets a neutral default.** If years of experience are unknown the sub-score is 5, and if expected pay is missing it is 7. Defaults keep an empty field from sinking a candidate, but they also reward vague resumes slightly.
5. **A score is not a hiring decision.** It is a sort order. Read the reasons, and read the resumes near the cut line, not only the top.

The fix for all five is the same habit: audit your own results. Our guide to the [AI hiring bias audit](/blog/ai-hiring-bias-audit) shows how to run a first adverse-impact check on your own pipeline in a spreadsheet.

## What to demand from any AI hiring vendor

Ask for these in writing. A vendor that is proud of its design will answer them quickly.

- A list of every input to the score and a list of inputs that are never used
- The weights, or a clear statement that there are none
- The model and prompt version stored with each result
- An example of a written reason that points to a line in a resume
- What happens when a field is missing
- Whether any candidate can be rejected automatically without a person
- Whether an independent party has audited the tool for bias, and when
- How a recruiter overrides, re-runs or removes a score

Also ask where the data goes and whether the vendor trains models on your candidates' data. Our [ATS buyer's guide](/blog/best-applicant-tracking-systems) compares how a dozen tools handle AI screening.

## What the law expects, in general terms

Rules differ by place. New York City's Local Law 144 covers automated employment decision tools used to screen candidates for jobs in the city: it requires a bias audit within the year before use, a public summary of the results and notice to candidates ten business days before use, according to the city's Department of Consumer and Worker Protection. Enforcement began on 5 July 2023. Other jurisdictions are adding duties, and litigation such as *Mobley v. Workday* alleges that a vendor's AI recommendation tool discriminated by age. That case is an allegation, not a finding.

Explainability helps in each setting because you can show what the tool did. Our overview of [AI hiring laws](/blog/ai-hiring-laws) covers the main rules, and the [AI hiring compliance checklist](/blog/ai-hiring-compliance-checklist) turns them into steps. This is not legal advice; check with counsel.

## Try Zliptal if you want the reasoning on every score

Zliptal scores every applicant from 0 to 10 with the weights and written reasons in view, at one flat price for the whole team. It has no self-serve trial, no interview scorecards and no native integrations, so read the limits above first. [Create your Zliptal workspace](/sign-up) when you are ready to test it on a live role.

## Frequently asked questions

### What is explainable AI in hiring?

Explainable AI in hiring means a person can see how a candidate score was produced: the inputs, the weight of each, the written reasons and the model version. It lets a recruiter check a score against the resume and lets an employer defend a decision. It does not require a simple model, only a visible process.

### Can AI candidate scoring be fair?

It can be a useful sort order, but no scoring is automatically fair. Fairness depends on the inputs, the weights and who reviews the results. Look for tools that exclude protected characteristics from the prompt, show their reasoning, keep a person in charge of decisions and can be audited for adverse impact on your own data.

### How does Zliptal score candidates?

Zliptal combines six sub-scores into a 0 to 10 total: skills 35%, experience 20%, relevance 20%, location 10%, compensation 10% and education 5%. A language model supplies only the relevance score and the written summary, strengths and concerns. The other four sub-scores come from rules, and a recruiter makes every decision.

### Does AI hiring software reject candidates automatically?

Some tools can, and some do not. Zliptal does not: its score sorts the list and recruiters move candidates between stages. Whatever tool you use, ask whether any automatic rejection exists, and switch it off unless a person reviews each rejected candidate.

### What should I ask an AI hiring vendor?

Ask which inputs feed the score, what the weights are, what happens when data is missing, which model and prompt version produced each result, whether any rejection is automatic and whether an independent audit exists. Also ask how a recruiter overrides a score and whether your candidates' data trains the vendor's models.

### Is explainable AI required by law?

No single rule requires it everywhere. New York City's Local Law 144 requires bias audits, public summaries and candidate notice for covered tools, and other places set their own duties. Explainability is not a legal safe harbour, but it makes audits and challenges easier to answer. Check with counsel for your jurisdiction.
