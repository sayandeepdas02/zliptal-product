---
title: 'AI resume screening: how it works, where it fails and 12 questions for any vendor'
metaTitle: 'AI resume screening: how it works and fails'
description: 'AI resume screening explained: how tools parse, match and score applicants, where they fail, what the law says, and 12 questions to ask any vendor.'
date: '2026-12-05'
updated: '2026-12-21'
author: 'Sayandeep Das'
category: 'Guides'
featured: false
keywords:
  - 'ai resume screening'
  - 'is ai resume screening accurate'
  - 'ai resume screening bias'
  - 'best ai resume screening tools'
  - 'ai resume screener'
takeaways:
  - 'AI resume screening software parses each application into structured data, compares it with the job, and returns a score, a category or a criteria check. Most tools then leave the advance or reject decision to a person.'
  - 'The common failures are parsing errors, keyword stuffing, proxies for protected traits and written reasons that sound confident but are not tied to the resume.'
  - 'An AI tool that cannot explain a score should not be allowed to produce one. Ask for the criteria, the weights, and the text in the resume that earned each point.'
  - 'Hiring-AI rules already apply in New York City and Illinois, and the EU treats recruitment AI as high risk from December 2027. This is general information, not legal advice.'
---

AI resume screening is software that reads job applications and ranks, scores or sorts them so a person can start with the strongest. It exists because a single posting can draw hundreds of applications, and nobody on a small team has time to read them all carefully.

This guide explains how the technology works, where it fails, how different tools design it, what the law says in general terms, and 12 questions to put to any vendor. We make Zliptal, an applicant tracking system (ATS) that scores every applicant, so we describe our own design alongside others and say what ours does not do. Competitor details come from vendor pages checked in November 2026.

## How does AI resume screening work?

AI resume screening works in four steps: parsing, matching, scoring and explaining. The software turns a resume into structured fields, compares those fields with the job's requirements, produces a score or category, and writes a reason. Each step can fail independently, which is why a good tool shows you all four.

### Step 1: parsing

Parsing converts a PDF or document into fields: names of employers, job titles, dates, skills, education and location. Older parsers use rules and templates. Newer ones use language models that read the text more flexibly. Parsing is the least glamorous step and the one where silent errors start, because everything later depends on it.

### Step 2: matching

Matching compares those fields with the job. Keyword matching looks for exact skills. Semantic matching, which uses embeddings (numerical representations of meaning), can see that "built payment APIs" is relevant to a "backend engineer" job even without the word "backend". Modern tools mix both.

### Step 3: scoring

Scoring turns the match into something you can sort. Designs differ. Some give a number, some give a category such as Strong or Partial, and some only mark whether criteria are met. We compare these designs below.

### Step 4: explaining

Many current tools use a large language model to write a short summary of why a candidate fits. This is the step most prone to fluent errors, because a model can write a convincing reason that is not grounded in the resume. Good tools quote or cite the resume text.

## How do different tools design AI screening?

The tools below make different design choices, and the differences matter more than the marketing. Each is described from the vendor's own pages as of November 2026.

| Design | Example | What you see | Trade-off |
|---|---|---|---|
| Criteria checked, no number | Ashby | Whether each criterion you wrote is met, with citations | Easy to audit, but no overall ranking |
| Categories with a breakdown | Greenhouse Talent Matching | Strong, Good, Partial, Limited or Needs manual review, with matched skills and experience | You set the weights; categories are coarse |
| 0 to 10 score against the job and criteria | Breezy HR | A score from 0 to 10 against the job description and up to five criteria | Easy to sort, depends on how you write criteria |
| 0 to 10 score from fixed weights | Zliptal | A score, a written summary, strengths and concerns | Weights are fixed, so you cannot reweight them yourself |

Ashby says its AI checks applications against criteria with citations and does not give numerical ratings. Greenhouse says Talent Matching never advances or rejects candidates automatically, and that recruiters set the criteria and their weights. Breezy HR's Applicant Insights scores applicants from 0 to 10 and its separate Resume Audit flags auto-generated or keyword-stuffed resumes. Workable, Manatal, Lever and others also offer screening; our [roundup of AI recruiting tools](/blog/best-ai-recruiting-tools) compares them by job and price.

### How Zliptal scores an applicant

Zliptal scores every applicant from 0 to 10 using fixed weights: skills 35%, experience 20%, relevance 20%, location 10%, compensation 10% and education 5%. It adds a written summary, strengths and concerns.

Here is an illustrative example, with made-up numbers, of how a weighted score works. If a candidate earns 9 of 10 on skills, 7 on experience, 8 on relevance, 10 on location, 6 on compensation and 5 on education, the score is 0.35 x 9 + 0.20 x 7 + 0.20 x 8 + 0.10 x 10 + 0.10 x 6 + 0.05 x 5. That is 3.15 + 1.4 + 1.6 + 1.0 + 0.6 + 0.25, which is 8.0. The point is that you can follow the arithmetic and argue with any single input.

What it does not do: the weights are fixed, so you cannot change them per job. There is no interview recording and no scorecards. AI screening is metered by credits, with 250 a month on Pro and 500 on Max.

## Where does AI resume screening fail?

AI resume screening fails in five predictable ways. Knowing them tells you what to test in a trial.

- **Parsing errors.** A two-column resume, a table, a scanned PDF or an unusual date format can scramble fields. A candidate's last job may be read as their first, or their skills section dropped. The score is then computed from wrong data.
- **Keyword stuffing and fake resumes.** Candidates and tools now write resumes with AI, and some paste hidden keywords. Greenhouse's 2026 Future of Hiring Employer Report, a vendor survey of 1,347 employers, found 90% believe they rejected real candidates because applications looked fake or AI-generated. Over-filtering for "fake" is a failure too.
- **Proxies for protected traits.** A model may never see age, race or gender yet still learn from signals that correlate with them: graduation year, a name, a postcode, gaps in work history. This is the central bias risk, and it is hard to see without testing outcomes.
- **Ungrounded reasons.** A language model can say a candidate "led a team of ten" when the resume says "contributed to a team of ten". Always check the reason against the text.
- **Missing context.** A career changer, a founder or a self-taught engineer often looks weaker on paper than in person. Screening tools tend to reward familiar paths.

Accuracy is therefore not a single number. Ask what the tool was tested against, because a score can be consistent and still wrong in the same direction for everyone.

## Is AI resume screening accurate and fair?

AI resume screening can be useful and still be wrong for individuals, so treat it as a sorting aid, never a verdict. No vendor can honestly promise it is free of bias. What you can do is check how it behaves on your own applicants.

The recognised yardstick for adverse impact in the United States is the four-fifths rule from the federal Uniform Guidelines on Employee Selection Procedures. If one group's selection rate is below 80% of the highest group's rate, that is generally treated as evidence of adverse impact, and a prompt to look closer. It is a screening heuristic, not a legal safe harbour.

Predictive value is a separate question. In a 2022 paper in the Journal of Applied Psychology, Sackett, Zhang, Berry and Lievens re-examined decades of research and found structured interviews to be among the strongest predictors of job performance, with an operational validity of 0.42. The lesson for resume screening is modest: a resume score narrows a pool, but structured interviews and work samples do the real predicting. Our guide to [how to improve your recruitment process](/blog/how-to-improve-recruitment-process) shows where each step fits.

## Do applicant tracking systems auto-reject resumes?

Not by default, and the popular belief that a formatting quirk gets you auto-rejected is overstated. Greenhouse's documentation says Talent Matching does not auto-reject or auto-advance any candidate, including those in lower categories. Greenhouse also offers a separate, rule-based auto-reject feature that employers configure on screening questions, such as work authorisation. So a rejection usually comes from a person or a rule someone set, not from the AI reading the resume. Practice varies by employer and tool, so ask how yours is configured.

## What does the law say about AI resume screening?

Hiring-AI rules differ by place and are changing, so this is a general map and not legal advice; check with counsel for your situation.

- **New York City Local Law 144** has been enforced since July 2023. Employers using an automated employment decision tool need a bias audit within the prior year, a public summary, and notice to candidates ten business days before use, according to the city's Department of Consumer and Worker Protection.
- **Illinois HB 3773** amends the state Human Rights Act, effective January 1, 2026, to cover discriminatory use of AI in employment decisions and to require notice to workers.
- **The EU AI Act** classifies AI used for recruitment, including software that sorts CVs, as high risk. The Commission says the high-risk obligations for employment now apply from 2 December 2027 after the 2026 Omnibus changes. GDPR and discrimination law apply in the meantime.
- **Lawsuits** test the same questions. In *Mobley v. Workday*, a federal court in California preliminarily certified a nationwide age-discrimination collective in May 2025, and the case was still proceeding in mid-2026. Workday says its tools do not make hiring decisions.

California, Colorado and other places have rules or pending rules too, so check where your candidates live, not only where you are.

## What can you use instead of resume screening?

Some recruiters in community threads skip resume reading altogether and screen on something short and specific. Four alternatives are worth trying:

- **A short application question** that asks for one real example, such as "describe a time you fixed a slow process". It is hard to fake with a template.
- **A work sample** of 20 to 30 minutes, paid if it is longer.
- **An asynchronous video answer**, so you hear the person without scheduling a call.
- **A voice or chat screen** run by software. If you use one, check how recordings are stored and say so in your privacy notice.

None of these remove the need for a person to decide. They change the evidence you decide on, from a resume, which can be polished by AI, to an answer, which shows how someone thinks.

## If you are the applicant: what should you know?

Employers use AI screening more often than they say, and the rules for telling you vary by place. Where a law requires notice, as in New York City and Illinois, the employer should tell you. Beyond that, you usually cannot opt out of screening, but you can ask the recruiter whether a person reviews every application and whether another way to apply exists. The practical advice is the same as before: a clear, single-column resume that uses the language of the job honestly, and concrete results you can explain in an interview.

## 12 questions to ask any AI resume screening vendor

Put these to every vendor in writing. A vendor that answers them clearly has probably thought about them. Our [best AI recruiting tools](/blog/best-ai-recruiting-tools) guide shows the answers we found for twelve products.

| # | Question | What a good answer looks like |
|---|---|---|
| 1 | What exactly produces the score: rules, a model, or both? | A plain description of each step, parsing to explanation |
| 2 | Can I see the criteria and weights? | Yes, per job, written down |
| 3 | Does every score come with a reason tied to the resume text? | Reasons that quote or point to the resume |
| 4 | Does the tool ever reject or advance a candidate on its own? | No, or only through rules I configure myself |
| 5 | Can a candidate be re-scored or reviewed by a person on request? | Yes, with a clear process |
| 6 | Which fields does the tool use, and which does it ignore? | A list that excludes protected traits and obvious proxies |
| 7 | Has an independent party audited it for bias, and can I see the summary? | A named auditor and a shareable summary |
| 8 | What happens to candidate data: stored where, used for training? | A written policy, with training on my data off by default |
| 9 | How does it handle odd resume formats and non-English resumes? | Examples, and a way to flag parse failures |
| 10 | How is AI use priced: flat, per seat or per credit? | A clear cost per applicant at my volume |
| 11 | Which hiring-AI laws do you support, and what must I do? | Specific laws named, with a notice or audit process |
| 12 | Can I export scores and reasons for my records? | Yes, in a usable format |

Test question 3 yourself. Take five resumes you know well, run them through a trial, and check whether each written reason matches what is on the page.

## How to run AI screening safely in a small team

You do not need a compliance department to be careful. A short routine covers most of the risk.

1. **Write the criteria before you open applications.** Decide what matters for the job, in order, so the tool and you are measuring the same thing.
2. **Read the reasons, not just the scores.** Spend your time on the reasons for the top ten and the bottom five.
3. **Spot-check the low scorers.** Open a handful below your cut-off every week to catch good people the tool missed.
4. **Keep a person on every decision.** The tool sorts; you advance or reject.
5. **Keep records.** Save the score, the reason and your decision for each candidate.
6. **Tell candidates.** Say in the job post that you use AI to help review applications, and note any local notice rules.

For tools and prices, see our guides to the [best applicant tracking systems](/blog/best-applicant-tracking-systems) and [recruiting software](/blog/recruiting-software).

## Try Zliptal to see a score explained

If you want to test a scored, explained shortlist on a real role, Zliptal scores every applicant from fixed weights and writes the reasoning beside the score. [Create your Zliptal workspace](/sign-up) and compare its reasons against the resumes yourself, using the questions above. Zliptal offers no self-serve trial, so start with one role on the Pro plan.

## Frequently asked questions

### What is AI resume screening?

AI resume screening is software that reads job applications and ranks, scores or sorts them against a job description. It usually parses the resume into fields, matches them with the job, produces a score, category or criteria check, and sometimes writes a short reason. A person should still make the advance or reject decision.

### Is AI resume screening accurate?

It can be a useful sorting aid, but accuracy depends on parsing quality, the criteria you set and the job. No tool is free of errors or bias. Check results by spot-checking low scorers, reading the written reasons against the resumes, and looking at outcomes by group using the four-fifths rule as a prompt.

### Is AI resume screening biased?

It can be. A model may learn from proxies for protected traits, such as graduation year, name or postcode, even without seeing the trait itself. Vendors can reduce this with audits and careful design, but you should still monitor outcomes on your own applicants and keep a person in every decision.

### Is it legal to use AI to screen resumes?

Generally yes, with conditions in some places. New York City requires a bias audit and notice, Illinois requires notice from January 2026, and the EU classes recruitment AI as high risk from December 2027. This is general information, not legal advice; check current rules with counsel.

### Do ATS systems automatically reject resumes?

Not by default. Greenhouse says its AI matching never rejects automatically, though employers can set rule-based auto-reject on screening questions. Most rejections come from a person or a rule someone configured. Ask any vendor whether auto-reject exists in the product and who controls it.

### What are the best AI resume screening tools?

For small teams, Zliptal, Breezy HR, Greenhouse, Ashby, Manatal and Workable all offer AI screening, with different designs: scores, categories or criteria checks. Choose by how well the tool explains itself and how it prices AI use. Our [best AI recruiting tools](/blog/best-ai-recruiting-tools) guide compares them.

### Should I opt out of AI resume screening?

Usually you cannot, because the choice belongs to the employer. Where the law requires notice, you may be told, and some places let you ask for an alternative. If you are unsure, ask the recruiter whether a person reads every application.

### Do employers check if resumes are AI-generated?

Some try, but detector scores are unreliable and produce false positives. More employers check facts instead: they ask for specifics in a short call, verify jobs and look at work samples. Using AI to edit a resume is common. Inventing experience is the problem.
