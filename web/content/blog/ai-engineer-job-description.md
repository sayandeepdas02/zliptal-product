---
title: 'AI engineer job description: a scope-first template with a sample interview loop'
metaTitle: 'AI engineer job description template'
description: 'A copy-paste AI engineer job description that starts with the problem, not a framework list, plus variants for ML and applied roles and a sample interview loop.'
date: '2026-12-09'
author: 'Sayandeep Das'
category: 'Guides'
featured: false
keywords:
  - 'ai engineer job description'
  - 'llm engineer job description'
  - 'rag engineer responsibilities'
  - 'ai engineer requirements'
  - 'ai engineer job posting'
takeaways:
  - 'A good AI engineer job description opens with the problem the person will own and how success is measured, not a list of frameworks that will be outdated next quarter.'
  - 'Name evaluation in the responsibilities. If the post never mentions evals, it reads as a general software role with a trend word, and strong candidates notice.'
  - 'Separate must-haves from nice-to-haves, and keep must-haves to five or fewer: shipped LLM work, evaluation habit, retrieval basics, production engineering and clear communication.'
  - 'The template below is complete and copy-paste, with variants for an applied AI engineer, an ML engineer and an AI product engineer, plus a sample interview loop.'
---

An **AI engineer job description** should describe the problem the person will solve, how you will judge their work and what you will test in the interview. It should not be a stack of framework names. Most posts for this role are written either for the pre-LLM "ML engineer" or as a keyword list, and both attract the wrong applicants.

This guide gives you a complete template to paste and edit, three variants, notes on each section and a sample interview loop. If you are still deciding which role you need, start with our guide on [how to hire an AI engineer](/blog/how-to-hire-an-ai-engineer). We make Zliptal, an applicant tracking system (ATS), and a short section at the end covers how to publish and screen from it.

## The AI engineer job description template

Copy this block, then replace everything in square brackets. Keep it under about 600 words once filled in. Applicants read the first screen and decide.

```
AI Engineer: [Company name]
[Location or remote region] | [Full-time] | [Pay range: low to high, currency]

The problem
[Company] helps [customer] do [job]. Today, [painful manual or broken
process]. We are building [specific AI feature, e.g. "an assistant that
answers questions about a customer's contracts using only their own
documents"] and need an engineer to own it from first prototype to
production.

What success looks like
- In 30 days: you have read our codebase, shipped a small fix and
  proposed an evaluation set for [feature].
- In 90 days: [feature] is live for [number or group of] users and we
  can see its quality on a dashboard.
- In 12 months: answer quality, cost per request and latency are all
  tracked, and you have shaped what we build next.

What you will do
- Design and build LLM-powered features: prompts, retrieval, tool use
  and structured outputs.
- Build and maintain evaluation sets and automated checks, so we can
  tell when a change makes answers better or worse.
- Own quality, cost and latency in production: tracing, caching,
  timeouts, fallbacks and rate limits.
- Work with [product / design / customers] to decide what the model
  should and should not do.
- Review failures every week and turn them into fixes and new tests.

What we are looking for (must have)
- You have shipped at least one LLM-based feature to real users and can
  describe what went wrong and how you fixed it.
- You write evals before and after changes, and can explain how you
  decided a result was good enough.
- You understand retrieval: chunking, ranking, freshness and how to
  debug a bad answer.
- You are a solid software engineer: [language], APIs, tests, deploys.
- You explain trade-offs clearly to non-engineers.

Nice to have
- Experience with [fine-tuning / agents / voice / multimodal].
- Experience in [our industry].
- Open-source work or public write-ups on your own projects.

You do not need
- A PhD, or experience training large models from scratch.

How we hire
1. 30-minute intro call.
2. A two-hour take-home: build a small question-answering pipeline
   over sample documents and an evaluation set for it. Paid if it
   runs longer than two hours. You may use AI coding assistants.
3. 60-minute technical review of your take-home with an engineer.
4. 45-minute conversation about product and how we work.
We aim to decide within one week of your final interview.

About [Company]
[Two or three honest sentences: stage, size, funding or revenue only
if you want to share it, how the team works, how decisions are made.]

Pay and benefits
[Pay range, equity range if any, benefits, time off, remote policy.]

[Equal opportunity statement and how to request an accommodation.]
```

## Why the template starts with the problem

Candidates with options pick problems, not stacks. A paragraph about the customer and the broken process tells a strong engineer whether the work is interesting, and it filters out people who only want to use a trendy tool. It also forces you to decide what you are building, which is the step founders skip most often.

The "what success looks like" block is the other half. It replaces vague promises with checkpoints, and it gives the first interviews something concrete to discuss.

## Responsibilities: what to include and what to cut

Good responsibilities describe outcomes and habits. They name the work that distinguishes this role from a general software job.

| Include | Why | Cut |
|---|---|---|
| Building and maintaining evaluation sets | Separates people who measure quality from people who demo | "Leverage cutting-edge AI" and similar filler |
| Owning cost, latency and reliability in production | Signals real deployment experience | A list of every framework you have heard of |
| Debugging retrieval (chunking, ranking, freshness) | A common source of bad answers | "Rock star", "ninja" or "10x" |
| Deciding with product when a model should not answer | Shows judgment and safety thinking | Responsibilities that belong to three other jobs |
| Weekly review of real failures | Builds the feedback loop | Research duties you do not fund |

A retrieval-augmented generation (RAG) engineer is the common shape of this role: the engineer builds a system that fetches relevant company data and gives it to a model so answers stay grounded. If your project is RAG, say so plainly in the first paragraph; "RAG engineer responsibilities" is also how many candidates search.

## Requirements: must-have versus nice-to-have

Keep must-haves to five or fewer. Every extra requirement shrinks your pool, because capable candidates often skip posts when they miss a listed line. Be strict about what is truly required.

Good must-haves test behaviour, not tool names:

- **Shipped work.** "Has shipped an LLM feature to real users", not "3 years of LangChain".
- **Evaluation.** "Builds test sets and tracks regressions."
- **Retrieval basics.** Search, ranking and data quality.
- **Engineering fundamentals.** Tests, APIs, deployment.
- **Communication.** Clear writing and trade-off discussion.

Years of experience are a weak proxy here. The role is only a few years old, so asking for "5+ years of LLM experience" excludes nearly everyone, including your best candidates. Ask for the behaviour instead.

## Three variants

Use the template as a base and change these sections.

### Applied AI engineer

Use this when you are adding LLM features to an existing product and the engineer will work across the stack. Add "own the feature from prototype to production" to the first paragraph and keep the template's must-haves. Replace the nice-to-have list with product skills such as user research, analytics and experiment design.

### ML engineer

Use this when you must train or fine-tune your own models. Change the must-haves to: experience training and evaluating models on real data; data pipeline and feature engineering skills; model serving and monitoring; and an understanding of when a hosted model is the better answer. Add GPU infrastructure and cost control to the responsibilities. Drop "has shipped an LLM feature" as a hard requirement.

### AI product engineer

Use this when the role is mostly product engineering with AI as one tool. Lead with the user problem, lower the machine-learning requirements to "comfortable with model APIs and prompt design", and raise front-end, design-system and experimentation skills. This role often suits a strong full-stack engineer who is curious about AI; our [software engineer job description](/blog/software-engineer-job-description) is a better base if the AI work is a small share of the job.

| Variant | Hire when | Lead with | Hard requirement |
|---|---|---|---|
| Applied AI engineer | LLM features in a live product | The feature and its users | Shipped LLM work and evals |
| ML engineer | You must train or tune models | The data and the model goal | Training and serving experience |
| AI product engineer | AI is one part of a product role | The user problem | Strong product engineering |

## A sample interview loop

Publish the loop in the post, as the template does. It tells candidates what to expect and shows you are organised. Here is a typical loop with what each stage tests.

| Stage | Length | Interviewer | What it tests | Score on |
|---|---|---|---|---|
| Intro call | 30 min | Hiring manager | Motivation, shipped work, pay fit | Shipping product |
| Take-home | 2 hours | Candidate alone | Eval habit, retrieval basics, honesty | Evaluation, retrieval |
| Technical review | 60 min | Senior engineer | Depth, live extension of their code | Cost and reliability, judgment |
| Product conversation | 45 min | Founder plus a peer | Trade-offs, communication | Judgment, communication |

Give every interviewer the same scorecard, ask for written feedback before discussion and decide within a few days. The full take-home brief and scoring method are in our guide on [how to hire an AI engineer](/blog/how-to-hire-an-ai-engineer).

## Pay range and legal notes

Include a pay range. Several US states and cities require ranges in job postings, and candidates skip posts without one. The exact rules differ by place and employer size, so check where you hire; this is general information, not legal advice. Salary data for AI roles varies widely between public sources, so we do not quote a figure. Use a named compensation survey, such as Carta's or Pave's startup data, and the offers you see locally.

If you use an automated tool to screen applicants, some jurisdictions regulate it, New York City's Local Law 144 on automated employment decision tools being a well-known example. Ask counsel what applies to you.

## Mistakes that weaken an AI engineer post

- **Listing the whole AI stack.** Frameworks change faster than a post gets revised. Name the problem and the skills.
- **Asking for a PhD for a product role.** It filters out good engineers.
- **Not mentioning evaluation.** It signals you have not thought about quality.
- **Hiding the pay range.** It lowers applications from the people you want.
- **Mixing three jobs.** If you need a researcher, an ML engineer and a front-end developer, hire in stages. Our guide to [writing a job description](/blog/how-to-write-a-job-description) covers the general structure.

## Try Zliptal for this role

Zliptal lets you publish the job with a custom careers page, collect applications and score each applicant 0 to 10 against the role with a written summary of strengths and concerns. The scoring weights are fixed, so it is a first read, and the take-home is your real test. [Create your Zliptal workspace](/sign-up) when the post is ready.

## Frequently asked questions

### What should an AI engineer job description include?

It should include the problem the person will own, what success looks like at 30 days, 90 days and a year, responsibilities that mention evaluation, production cost and latency, five or fewer must-have requirements, the interview process and a pay range. Leave out long framework lists and vague filler phrases.

### What are the main AI engineer requirements?

The core requirements are shipped LLM work, a habit of writing evaluations, retrieval basics, solid software engineering and clear communication. Frameworks and degrees are weaker signals. Ask for behaviours you can test in a take-home, rather than years of experience in a role that is only a few years old.

### How is an LLM engineer job description different from an ML engineer one?

An LLM or AI engineer post focuses on building with hosted models: prompts, retrieval, tool use and evals. An ML engineer post focuses on training, tuning and serving models, plus data pipelines and infrastructure. Use the ML version only if you must train a model yourself.

### What are RAG engineer responsibilities?

A RAG engineer builds systems that retrieve relevant company data and give it to a model so answers stay grounded. Responsibilities include chunking and indexing documents, tuning search and ranking, writing prompts, handling answers that are not in the data, and evaluating quality against a test set.

### Should I require a degree for an AI engineer?

No, not for product work. Evidence of shipped features and good engineering practice predicts success better than a degree. Research roles or custom-model work may reasonably prefer advanced training. State the requirement only when the work truly needs it, and test the skills directly instead.
