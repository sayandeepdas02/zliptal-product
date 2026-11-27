---
title: 'ChatGPT prompts for recruiters: 30 prompts that work and 6 you should not use'
metaTitle: 'ChatGPT prompts for recruiters (30 that work)'
description: '30 copy-paste ChatGPT prompts for recruiters: job posts, outreach, interview questions, scorecards and rejections, plus 6 prompts to avoid and why.'
date: '2026-12-25'
author: 'Sayandeep Das'
category: 'Guides'
featured: false
keywords:
  - 'chatgpt prompts for recruiters'
  - 'ai prompts for hiring'
  - 'chatgpt job description prompt'
  - 'chatgpt candidate screening prompt'
  - 'chatgpt for recruiters'
takeaways:
  - 'ChatGPT is good at drafting and reorganising text you give it: job posts, outreach, interview questions, rubrics and rejection emails. It is a poor tool for deciding who gets an interview.'
  - 'A reliable recruiting prompt has five parts: a role, the context, the task, the constraints and the output format. Square-bracket placeholders make each prompt reusable.'
  - 'Never paste names, contact details, resumes or notes about identifiable candidates into a tool unless your plan and data agreement cover it. Anonymise first or use your own words.'
  - 'Six prompts to avoid: ranking candidates, detecting AI-written resumes, guessing age, gender or ethnicity, inferring fit from a name or photo, auto-rejecting, and asking for legal advice.'
  - 'When you need every applicant scored the same way, with the reasoning written down, use an applicant tracking system built for it rather than a chat window.'
---

These ChatGPT prompts for recruiters are copy-paste templates for the writing and organising work that eats a hiring week: job posts, outreach, interview questions, scorecards and candidate emails. We make Zliptal, an ATS, so we see where chat tools help and where they stop. The short version: ChatGPT drafts well and decides badly, so every prompt below sticks to drafting.

You will get 30 prompts grouped by task, a five-part structure for writing your own, six prompts you should not use, and a plain list of what to keep out of a chat window. We have not benchmarked ChatGPT against anything, and no output is quoted as a result. The advice is about how to ask, what to check and what to leave to people.

## ChatGPT prompts for recruiters at a glance

| Task | Prompts | What to check before you use the output |
|---|---|---|
| Job posts | 1 to 5 | Pay range, must-haves and anything the model invented |
| Sourcing and outreach | 6 to 10 | Tone, facts about the person and the company |
| Screening support | 11 to 14 | That it builds a rubric, not a verdict on a person |
| Interview questions and scorecards | 15 to 20 | That every question maps to a skill the job needs |
| Notes and feedback | 21 to 24 | Accuracy against your own notes |
| Candidate emails | 25 to 27 | Law, honesty and tone |
| Spreadsheets and process | 28 to 30 | Formulas and totals, tested on a small sample |

## How do you write a good recruiting prompt?

A good recruiting prompt gives the model five things: a role, the context, the task, the constraints and the output format. Vague prompts ("write a job description for a developer") return generic text. Specific prompts return something you can edit in five minutes rather than rewrite in thirty.

Here is the pattern, with a worked example you can adapt:

```
ROLE: You are a recruiter at a [COMPANY SIZE]-person [INDUSTRY] startup.
CONTEXT: We are hiring a [JOB TITLE] who will [MAIN OUTCOME]. Our stack and
tools: [TOOLS]. Location: [LOCATION / REMOTE POLICY]. Pay: [RANGE].
TASK: Write a job post.
CONSTRAINTS: Plain language, no cliches, under 450 words. Do not invent
benefits, perks or requirements. Mark anything you are unsure of with [CHECK].
FORMAT: Headings for About us, The role, What you will do, What we need,
Pay and benefits, How we hire.
```

Four habits make the biggest difference:

- **Paste your own facts.** The model fills gaps with plausible guesses. Give it the real pay range, tools and process.
- **Ask it to flag uncertainty.** "Mark anything you are unsure of with [CHECK]" turns silent guesses into visible ones.
- **Set a length and a format.** Word limits and headings stop rambling.
- **Iterate in the same chat.** "Shorter, and drop the second paragraph" beats starting over.

For a deeper walk-through of what a job post should contain, see our guide to [how to write a job description](/blog/how-to-write-a-job-description).

## What should you never paste into ChatGPT?

Do not paste anything that identifies a candidate: names, emails, phone numbers, full resumes, LinkedIn URLs, salary history or interview notes tied to a person. Consumer and business plans of AI tools have different data-use terms, and your own company or local privacy law may add rules. Check your plan's terms, and ask your counsel if you hire in the EU, the UK or California.

Three safer habits:

1. **Anonymise first.** Replace names with "Candidate A", and strip employers, schools and locations that would identify the person.
2. **Paste your notes, not their documents.** Summarise a resume yourself in two lines, then ask the model to help with the next step.
3. **Keep sensitive data out entirely.** Health, immigration status, family situation and anything about protected characteristics never belong in a prompt.

This is general guidance, not legal advice; check with counsel about your own obligations.

## 30 ChatGPT prompts for recruiters

Replace everything in [SQUARE BRACKETS]. Each prompt works best after you add the five-part context above at the start of the chat.

### Job post prompts

**Prompt 1: Write a first draft from a hiring manager's rambling**

```
Here are my rough notes from the hiring manager: [PASTE NOTES, NO NAMES].
Turn them into a clear job post for a [JOB TITLE]. Separate must-haves from
nice-to-haves. List any gaps or contradictions in the notes as questions
for me at the end.
```

**Prompt 2: Cut requirements that screen out good people**

```
Review this job post for requirements that are not truly needed on day one:
[PASTE POST]. List each requirement, say whether it is essential, and suggest
a shorter list of at most six must-haves. Flag years-of-experience rules and
degree requirements.
```

**Prompt 3: Remove biased or exclusionary language**

```
Read this job post and flag wording that could discourage qualified people
from applying (gendered terms, "rockstar", "young and energetic", culture-fit
phrases, unnecessary physical requirements). Suggest a plain replacement for
each. Do not change the requirements themselves.
```

**Prompt 4: Rewrite for a different audience**

```
Rewrite this job post so a [CAREER-CHANGER / JUNIOR / SENIOR] candidate sees
why the role is worth applying for. Keep every factual detail the same.
Original: [PASTE POST]
```

**Prompt 5: Draft a pay-range paragraph**

```
Write a short "Pay and benefits" section. Pay range: [RANGE]. Benefits: [LIST].
Add one sentence explaining how we decide where in the range an offer lands:
[YOUR REAL EXPLANATION]. Do not add any benefit I did not list.
```

If your job post will run in a state or city with pay-range rules, check the requirement for your location before you publish.

### Sourcing and outreach prompts

**Prompt 6: Build a search brief**

```
I need to find a [JOB TITLE] for a [COMPANY SIZE] startup. List 10 job titles
that candidates with this skill set might currently hold, 10 skills or tools
that appear on their profiles, and 5 kinds of companies they might work at.
```

**Prompt 7: Draft a Boolean string**

```
Write a LinkedIn Boolean search for [JOB TITLE] in [LOCATION]. Include
title variants, required skills ([SKILLS]) and exclusions for recruiters and
students. Explain each part in one line so I can adjust it.
```

**Prompt 8: Write a first outreach message**

```
Write a 90-word message to a [JOB TITLE] I found through [WHERE]. Mention
one specific thing about their public work: [DETAIL]. State the role, the
pay range [RANGE] and one reason it is interesting: [REASON]. End with one
easy question. No flattery, no "exciting opportunity".
```

**Prompt 9: Write a follow-up sequence**

```
Write two follow-up messages to the one above, sent 4 and 9 days later.
Each should add something new: [NEW FACT ABOUT ROLE OR TEAM]. Under 60
words each. The last one should make it easy to say no.
```

**Prompt 10: Adapt a message for a referral**

```
A current employee, [FIRST NAME], is referring [REFERRED PERSON FIRST NAME]
for [JOB TITLE]. Write a short, warm intro email that mentions the referrer,
the role and what happens next. Our process: [STEPS].
```

For ready-made messages by situation, see our [recruiting outreach message templates](/blog/recruiting-outreach-message-templates), and keep cold email compliance in mind when you send at volume.

### Screening support prompts

**Prompt 11: Turn a job post into a screening rubric**

```
From this job post, write a screening rubric with 5 criteria. For each,
describe what a strong, acceptable and weak signal looks like, using only
evidence that would appear in an application or a 15-minute call.
Post: [PASTE POST]
```

**Prompt 12: Draft knockout questions that are job-related**

```
Suggest 5 application questions that test whether a candidate meets the
hard requirements for [JOB TITLE] (for example, work authorisation for
[COUNTRY], availability for [SCHEDULE]). Avoid any question about age,
family, health or background unrelated to the job.
```

**Prompt 13: Draft a phone-screen script**

```
Write a 15-minute phone-screen script for [JOB TITLE]: a 1-minute intro, 6
questions in order, and a closing that explains next steps: [STEPS]. Add a
note after each question on what to listen for.
```

**Prompt 14: Summarise a candidate's own written answer**

```
Here is an anonymised written answer to the question "[QUESTION]":
[PASTE ANSWER]. Summarise it in three factual bullets. Do not rate it, do
not recommend a decision, and do not infer anything not stated.
```

### Interview question and scorecard prompts

**Prompt 15: Build a structured interview plan**

```
Design a 3-round interview plan for [JOB TITLE]. For each round, name the
skill being assessed, give 4 questions asked of every candidate, and list
the evidence that separates a strong answer from a weak one.
```

**Prompt 16: Behavioural questions for a single skill**

```
Write 6 behavioural questions that assess [SKILL, E.G. PRIORITISING UNDER
PRESSURE] for a [LEVEL] [JOB TITLE]. Start each with "Tell me about a time".
Add two follow-up probes per question.
```

**Prompt 17: A practical exercise**

```
Design a 45-minute work-sample task for [JOB TITLE] that reflects real work
at a [COMPANY SIZE] company. Include the brief for the candidate, the
materials needed, and a scoring guide with 4 criteria rated 1 to 4.
```

**Prompt 18: Create a scorecard**

```
Turn this rubric into an interview scorecard with a 1 to 4 scale and a one-
line definition for each score on each criterion: [PASTE CRITERIA].
Include a space for evidence quotes and a rule that scores are written
before the team discusses the candidate.
```

**Prompt 19: Check questions for legal risk**

```
Review these interview questions and flag any that ask about protected
characteristics or could produce answers I should not use in a decision
(age, family plans, religion, health, nationality): [PASTE QUESTIONS].
Suggest a job-related replacement for each flagged question.
```

**Prompt 20: Prepare interviewers**

```
Write a one-page briefing for interviewers about [JOB TITLE]: what the role
needs, the questions they own, the pitfalls to avoid (halo effect, similarity
bias, unplanned questions) and how to write evidence-based notes.
```

Our guides to [structured interviews](/blog/structured-interviews) and the [interview scorecard template](/blog/interview-scorecard-template) go deeper on the method behind prompts 15 to 20.

### Notes and feedback prompts

**Prompt 21: Tidy your own interview notes**

```
Here are my bullet notes from an interview, with no names: [PASTE NOTES].
Organise them under the scorecard criteria [LIST]. Keep my wording. Put
anything that does not fit under "Other". Do not add conclusions.
```

**Prompt 22: Find gaps in feedback**

```
Below are three interviewers' written feedback forms with names removed:
[PASTE]. List where they disagree, where evidence is missing and which
questions each interviewer did not cover. Do not recommend a hire or no-hire.
```

**Prompt 23: Write a hiring-manager update**

```
Write a 120-word weekly update for the hiring manager on the [JOB TITLE]
search. Numbers: [APPLICANTS], [SCREENED], [INTERVIEWED], [OFFERS]. Blockers:
[BLOCKERS]. Ask for two decisions: [DECISIONS].
```

**Prompt 24: Turn feedback into candidate-friendly language**

```
Rewrite this internal feedback as two or three sentences of honest, specific,
kind feedback I can share with the candidate: [PASTE, NO NAMES]. Remove
anything subjective or comparative to other candidates.
```

### Candidate email prompts

**Prompt 25: Reject after an application**

```
Write a rejection email under 80 words for someone who applied for
[JOB TITLE] and will not be interviewed. Be direct, respectful and specific
about the next step (we will keep their details for [TIME] if they agree).
No "unfortunately we regret".
```

**Prompt 26: Reject after interviews**

```
Write a rejection email for a candidate who completed [NUMBER] interviews.
Thank them for the specific time they gave, say the decision is final, share
one honest strength: [STRENGTH], and invite future applications if
appropriate. Under 120 words.
```

**Prompt 27: Delay update**

```
Write a short email to candidates waiting on a decision. Reason for delay:
[REASON]. New date: [DATE]. Apologise once, give the date and say who to
contact. Under 70 words.
```

### Spreadsheet and process prompts

**Prompt 28: Design a tracking sheet**

```
Design a Google Sheets hiring tracker with columns for stage, source, date
entered stage, and next action. Add formulas for days in stage and a
summary table of candidates per stage. Show the formula for each column.
```

**Prompt 29: Calculate source quality**

```
I have columns Source, Applied, Interviewed, Offered, Hired. Write
formulas for each source's interview rate, offer rate and hire rate, and
explain how to read a source with fewer than 20 applicants.
```

**Prompt 30: Plan next quarter's hiring**

```
We plan to hire [NUMBER] people in [ROLES] over [TIMEFRAME]. Assuming
[ASSUMED PIPELINE RATIOS, STATED BY ME], estimate the applicants and
interviews needed per hire and a week-by-week workload for one recruiter.
Show your arithmetic.
```

Prompts 29 and 30 produce arithmetic. Check totals by hand on a small example before you rely on them, because language models make calculation mistakes. Our [hiring plan template](/blog/hiring-plan-template) shows the maths in full.

## Which 6 ChatGPT prompts should recruiters not use?

Do not use ChatGPT to rank candidates, detect AI-written resumes, guess protected characteristics, judge people from a name or photo, reject people automatically, or give legal advice. Each one asks a general text model to make a decision it cannot justify, which creates legal, bias or privacy risk. Here is each, with the reason.

### 1. "Rank these candidates from best to worst"

Ranking turns a chat tool into a selection procedure. A general model has no fixed criteria, can give different answers to the same input on different runs, and cannot show how it weighted anything. In the United States, employers remain responsible under anti-discrimination law (Title VII, the Age Discrimination in Employment Act and the Americans with Disabilities Act) for tools they use to screen. New York City's Local Law 144 requires a bias audit and candidate notice for automated employment decision tools. See our guides to [AI hiring laws](/blog/ai-hiring-laws) and [AI resume screening](/blog/ai-resume-screening).

### 2. "Is this resume written by AI?"

AI-text detectors are unreliable, and the model cannot know. A candidate who writes clearly, or uses a spell-checker, can be flagged wrongly, and non-native English writers are an obvious risk. Ask for evidence instead: a work sample, a call about a specific project. We cover better signals in [how to spot AI-generated resumes](/blog/how-to-spot-ai-generated-resumes).

### 3. "Guess this candidate's age, gender or ethnicity"

Never ask a model to infer protected characteristics. The guess is unreliable, and the act of making it is the problem: you have created a record that you considered it. Equal-opportunity monitoring, where you do it at all, uses information candidates volunteer through a separate, voluntary form.

### 4. "Does this name or photo suggest a good fit?"

Names, photos, accents and addresses are proxies for protected characteristics. A model trained on human text carries human stereotypes. Strip names and photos from anything you paste, and judge evidence about the job.

### 5. "Reject everyone who does not match, and write the emails"

Automatic rejection from an unexplained model output removes the human check that most rules assume. The EU AI Act treats AI systems used for recruitment and candidate screening as high-risk; the European Commission's page says those obligations were extended to 2 December 2027. Even where no rule applies yet, a person should review any decision that ends someone's application.

### 6. "Is this interview question or clause legal?"

ChatGPT can flag common risks (prompt 19 does) but cannot give legal advice. Employment law varies by country, state and sometimes city, and models can state a rule confidently and wrongly. Use it to prepare questions for your lawyer, not to replace the answer.

## Where does ChatGPT stop and an ATS start?

ChatGPT is a good drafting assistant. An applicant tracking system (ATS), software that stores applications and moves candidates through hiring stages, is a record-keeping and workflow tool. The two do different jobs, and mixing them up is where recruiters get into trouble.

| Need | ChatGPT | An ATS |
|---|---|---|
| Draft a job post or email | Strong | Some have built-in drafting |
| Same criteria applied to every applicant | No, unless you re-prompt each time | Yes, where the system scores by fixed rules |
| Audit trail of who did what | No | Yes |
| Candidate data kept in one controlled place | No | Yes |
| Collect applications and run a pipeline | No | Yes |

AI scoring inside an ATS still needs a human decision. In Zliptal, every applicant gets a 0 to 10 score from fixed weights (skills 35%, experience 20%, relevance 20%, location 10%, compensation 10%, education 5%), plus a written summary of strengths and concerns, so you can see why. A person still decides. Our overview of [best AI recruiting tools](/blog/best-ai-recruiting-tools) compares the options, and [recruiting software](/blog/recruiting-software) covers the wider category.

## Try Zliptal for your next hire

Use the prompts above for drafting, and keep decisions, candidate records and scoring in a system built for them. Zliptal is an AI-native ATS for small teams with flat published pricing, unlimited jobs, candidates and team members, and a written reason behind every applicant score. [Start with Zliptal](/sign-up) when you want one place to run the process, or see [pricing](/pricing) first.

## Frequently asked questions

### Can ChatGPT be used for recruiting?

Yes, for drafting and organising text: job posts, outreach, interview questions, rubrics, notes and emails. It should not decide who is hired or rejected, and you should not paste identifiable candidate data into it without checking your plan's data terms. Treat every output as a draft that a person reviews.

### What is the best ChatGPT prompt for a job description?

The best prompt supplies your real facts and constraints. Include the role, outcomes, tools, location, pay range, a word limit and an instruction to mark anything uncertain with [CHECK]. Prompt 1 above turns a hiring manager's rough notes into a draft, and our [job description guide](/blog/how-to-write-a-job-description) shows what the finished post needs.

### Can ChatGPT screen resumes?

It can summarise or reformat text, but it should not screen people. A general model has no fixed criteria, can give inconsistent answers and cannot show an auditable reason. Several laws treat AI screening as a regulated activity. Use it to build a rubric (prompt 11), then apply that rubric through a process with human review.

### Is it safe to paste candidate resumes into ChatGPT?

Not by default. Resumes contain personal data, and AI tools differ in how they store and reuse inputs by plan. Anonymise first, check your plan's data-use terms and your privacy obligations, and ask counsel when you hire in regulated regions such as the EU, the UK or California.

### Are AI-written rejection emails a good idea?

They are fine as drafts. Prompts 25 to 27 produce short, direct emails. Edit each one so it is accurate and personal, and never state a reason for rejection that is not true. Honest, specific and brief is better than polished and vague.

### What should recruiters use instead of ChatGPT to rank applicants?

Use a structured process: fixed criteria agreed before you see applicants, the same scorecard for each person and a human decision. An ATS with transparent scoring can apply the criteria consistently, and our [explainable AI hiring](/blog/explainable-ai-hiring) guide shows what to ask vendors.
