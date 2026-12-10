---
title: 'How to hire an AI engineer in 2026: AI engineer vs ML engineer, scope and interview loop'
metaTitle: 'How to hire an AI engineer in 2026'
description: 'How to hire an AI engineer: AI engineer vs ML engineer, which one you need, where to find them, a two-hour work sample and an interview loop for startups.'
date: '2026-12-09'
author: 'Sayandeep Das'
category: 'Hiring Tips'
featured: false
keywords:
  - 'how to hire an ai engineer'
  - 'ai engineer vs ml engineer'
  - 'ai engineer interview questions'
  - 'hire llm engineer'
  - 'where to find ai engineers'
takeaways:
  - 'Most startups that ask for an ML engineer need an AI engineer: someone who ships product on top of existing models through APIs, retrieval and evals, not someone who trains models from scratch.'
  - 'Pick the role by the problem: an AI engineer for LLM features in your product, an ML engineer for custom models and training pipelines, a data scientist for analysis, and a researcher only if new methods are the product.'
  - 'The strongest single signal is a paid or time-boxed work sample where the candidate builds a small retrieval task and measures its quality with an eval set they design.'
  - 'Red flags are demo-only experience, no evaluation habit, and no opinion on cost and latency. Green flags are failure stories, a written eval, and clear trade-offs.'
  - 'Publish a pay range, benchmark it against a named compensation survey rather than a blog post, and move fast: strong candidates are usually weighing more than one offer.'
---

Here is how to hire an AI engineer: define the role by the problem you need solved, test candidates on a small build with a quality measure, and judge how they handle failure rather than how well they demo. Most early-stage companies that post for an "ML engineer" actually need an **AI engineer**, an engineer who builds product features on top of existing large language models (LLMs) through APIs, retrieval and evaluation.

This guide explains the difference between the roles, helps you pick one, and gives you a scorecard, a two-hour work sample and an interview loop you can copy. We make Zliptal, an applicant tracking system (ATS), so a short section near the end shows how we would run this search; the hiring advice itself does not depend on any tool.

## What is an AI engineer, and how is it different from an ML engineer?

An AI engineer is a software engineer who builds products with pre-trained foundation models: prompts, retrieval, tool calls, agents, guardrails and, above all, evaluation. An ML engineer trains, tunes and deploys custom models. The first role is mostly product engineering with a new set of components; the second is mostly model and data engineering.

The term spread after the 2023 Latent Space essay "The Rise of the AI Engineer", which argued that a new role was forming between ML research and ordinary software engineering. Job titles are still messy, so judge the role by the work, not the label.

| Role | What they build | Typical tools | Hire when |
|---|---|---|---|
| AI engineer | LLM features in your product: search, assistants, extraction, agents | Model APIs, vector or keyword search, eval harnesses, tracing | You want AI inside a product and have no need to train a model |
| ML engineer | Custom models, training and serving pipelines | PyTorch-style frameworks, feature stores, GPU infrastructure | Off-the-shelf models do not meet your accuracy, cost or privacy needs |
| Data scientist | Analysis, experiments, forecasts, metrics | SQL, notebooks, statistics | You need answers from data more than a new feature |
| Research scientist | New methods and papers | Research code, large-scale experiments | New methods are the product, and you can fund years of work |
| Software engineer | The product around the AI | Your stack | The AI part is a small feature and your team can learn it |

## Which hire do you actually need?

Start from the problem, not the title. If a founder says "we need an ML engineer", ask what the first project is. The answer almost always falls into one of four buckets, and each bucket points to a different hire.

| Your first project | You probably need | Why |
|---|---|---|
| Add an assistant, search or summarisation feature using a hosted model | AI engineer | The work is integration, retrieval, prompts and evals |
| Extract structured data from documents or emails at volume | AI engineer | Mostly prompt design, schema validation and an eval set |
| Predict churn, price or demand from your own data | Data scientist or ML engineer | A classic modelling problem; an LLM is the wrong tool |
| Train or fine-tune your own model for cost, latency or privacy reasons | ML engineer | Needs training, serving and data pipeline skills |
| Invent a new technique | Research scientist | Rare, expensive and slow; usually not an early-stage hire |

If the first project is the first row or second row, hire an AI engineer. If your team has no senior engineer yet, read our guide to [hiring your first engineer](/blog/how-to-hire-your-first-engineer) before you add a specialist, because an AI engineer still needs a codebase, deployment and a product owner around them.

## How to hire an AI engineer: the process in six steps

1. **Write the problem down.** One paragraph: what the feature does, who uses it, what "good" looks like and what happens when it is wrong.
2. **Pick the role.** Use the table above. Resist a hybrid job that asks for research, training, product engineering and design.
3. **Write a scorecard.** Five competencies, each with a strong signal and a weak signal, before you open the role.
4. **Write the job post.** Describe the problem and the evaluation expectations. Our [AI engineer job description template](/blog/ai-engineer-job-description) is a complete copy-paste version.
5. **Source and screen.** Post publicly and reach out directly to a few people whose public work matches. Screen on shipped work, not keywords.
6. **Run the loop.** A work sample, a technical conversation about the sample, a product conversation and a reference check. Decide within a week of the last interview.

## Write the scorecard before you write the job post

A scorecard is a short list of competencies you will score every candidate on, with the same scale for each interviewer. It keeps the loop honest and stops a charming demo from outweighing a missing skill. Use a 1 to 4 scale where 3 means "meets the bar for this role".

| Competency | Strong signal | Weak signal |
|---|---|---|
| Shipping product | Has put an LLM feature in front of real users and can describe what broke | Only notebooks, hackathon demos or tutorials |
| Evaluation | Builds a test set first, defines pass and fail, tracks regressions | "It looked good in my testing" |
| Retrieval and data handling | Can explain chunking, ranking, freshness and why retrieval failed on a real case | Treats retrieval as a library call with no tuning |
| Cost, latency and reliability | Talks about token budgets, caching, timeouts, fallbacks and rate limits unprompted | Unaware of what a request costs |
| Judgment and communication | Names trade-offs, says when not to use a model, explains it to a non-engineer | Hype, absolutes, or vague claims |

Weight "shipping product" and "evaluation" highest. A candidate who writes good evals can learn a new framework in a week; a candidate who cannot measure quality will ship confident nonsense in any framework.

## Where to find AI engineers

AI engineers are mostly employed and not actively applying, so a post alone rarely fills the role. Use three channels together.

- **Your own network and your users.** Ask your engineers and advisors who has shipped LLM features. Warm introductions convert far better than cold messages, and referrals are worth a clear process, as our guide on [hiring your first engineer](/blog/how-to-hire-your-first-engineer) describes.
- **Public work.** Open-source contributions to retrieval, evaluation and agent tooling, conference talks, technical write-ups and detailed posts on how someone debugged a production issue. Read the work before you message the person.
- **Search tools.** Plain-English people search can find engineers by what they have built. Our [best candidate sourcing tools](/blog/best-candidate-sourcing-tools) guide compares the main options, and a recruiting platform with sourcing built in, such as Zliptal's Max plan, lets you search in plain English and send outreach from the same screen.

Skip long keyword filters on resumes. "LangChain" or "RAG" on a CV tells you someone read about it; a link to a repo with an eval folder tells you far more.

## The work sample: a two-hour retrieval and eval task

A work sample is a small, realistic task the candidate completes using their own tools. For this role, the best one is a miniature of the actual job: answer questions over a set of documents, and prove the answers are good. Tell candidates they may use AI coding assistants, because your engineers will, and judge the reasoning rather than the typing.

Use a paid task if it runs past two hours. Send the brief below. It is deliberately open on the stack.

```
Task: question answering over our help-centre articles (time box: 2 hours)

Context
We have 40 short support articles (attached as text files). A user
asks a question in plain English. The system should answer using only
the articles and say "I don't know" when the answer is not in them.

Build
1. A small pipeline that takes a question and returns an answer plus
   the article(s) it used. Use any model API and any retrieval method.
2. An evaluation set of at least 15 questions you write yourself:
   10 answerable, 3 not answerable, 2 ambiguous.
3. A script that runs the evaluation and prints a pass or fail per
   question plus an overall score.

Submit
- The code and a README under 400 words covering: how it works, your
  score, two failures you found, and what you would do next.
- Approximate cost per question and the main source of latency.

We do not grade polish. We grade: is the eval honest, did you find real
failures, and can you explain a trade-off?
```

Score it on the scorecard. The README matters as much as the code: a candidate who lists two real failures and a plausible fix is showing exactly the judgment you are hiring for.

## A four-stage interview loop

Keep the loop short. Four stages, about five hours of candidate time in total, finished inside two weeks.

| Stage | Length | Who | What you learn |
|---|---|---|---|
| Intro call | 30 min | Founder or hiring manager | Motivation, shipped work, pay expectations |
| Work sample | 2 hours, candidate's time | Candidate alone | Eval habit, retrieval basics, honesty about failure |
| Technical review | 60 min | Senior engineer | Walks through their own code, then extends it live |
| Product and values | 45 min | Founder plus a product or design peer | Judgment, communication, how they handle ambiguity |

### AI engineer interview questions worth asking

Ask for stories, not definitions. These work in the technical review and the product conversation:

- "Tell me about an LLM feature that got worse after a change. How did you find out, and what did you do?"
- "How would you decide whether to fix a bad answer with a prompt change, better retrieval or a different model?"
- "Your feature costs three times what you planned. Where do you look first?"
- "When would you refuse to use a model for this problem at all?"
- "Show me how you would test this for a case we have not thought of."

Listen for specifics: names of failure modes, numbers from their own systems and a willingness to say "I do not know". Vague confidence is the signal to probe further.

## Red flags and green flags

| Red flags | Green flags |
|---|---|
| Only demos and tutorial projects | Production incidents they can describe in detail |
| No evaluation method beyond "I tried a few prompts" | Builds a test set before changing anything |
| Cannot estimate cost or latency per request | Brings up cost, caching and timeouts without being asked |
| Claims the model "just works" or "is always improving" | Describes failure modes and how they detect them |
| Wants only research problems in a product role | Enjoys shipping, iterating and talking to users |
| Cannot explain their own project's trade-offs | Can say what they would do differently |

A confident candidate who cannot show an eval is still a risk. Models change underneath your product, and an engineer without a measurement habit finds out from your customers.

## A worked example: one hire from 120 applicants

These numbers are illustrative, not benchmarks. A seed-stage startup posts an AI engineer role and gets 120 applications. A first read against the scorecard, using shipped work as the filter, moves 30 forward (30 ÷ 120 = 25%). Twelve of those return the work sample. The founder reviews the twelve READMEs and invites five to the technical review. Two reach the product conversation, and one gets an offer.

The useful lesson is where the time goes. Reading 120 applications takes far longer than reviewing 12 work samples, so the screening step is where tooling helps most. An ATS that ranks applicants against the job, with the reasoning written down, can cut the first read. It cannot judge an eval habit, so keep that for the work sample.

## Closing the candidate and setting pay

Publish a pay range in the job post. Several US states and cities require pay ranges in postings, and candidates skip posts without them; check the rules where you hire, and treat this as general information, not legal advice. Salary figures for AI roles are inconsistent across public sources, partly because job titles are not standardised, so we do not quote a number here. Benchmark against a named, current compensation survey from a payroll or equity platform (Carta and Pave both publish startup compensation data) and against offers you can see for your location and stage.

Closing is mostly speed and clarity. Give a decision within two to three days of the final interview, explain how the role will grow, and be specific about the problem the person will own. A candidate choosing between a startup and a larger company wants to know what they will actually build in the first ninety days.

## Try Zliptal for this hire

If you are screening a pile of applications for an AI engineer role, Zliptal scores every applicant 0 to 10 against your job with a written summary of strengths and concerns, and the Max plan adds plain-English talent sourcing. The score weights are fixed, so treat it as a first pass and rely on your work sample for the real decision. [Create your Zliptal workspace](/sign-up) to run your next role, or see our guide to the [best ATS for startups](/blog/best-hiring-tools-for-startups).

## Frequently asked questions

### What does an AI engineer do?

An AI engineer builds product features on top of existing foundation models. Typical work includes designing prompts, building retrieval over company data, connecting models to tools, adding guardrails and, most importantly, building evaluation sets that measure quality. They own the feature end to end, including cost, latency and reliability in production.

### What is the difference between an AI engineer and an ML engineer?

An AI engineer ships products using pre-trained models through APIs, retrieval and evals. An ML engineer trains, fine-tunes and serves custom models, so they work more with data pipelines, training infrastructure and model performance. Most startups building LLM features need the first; companies with proprietary data and training needs hire the second.

### How do I test an AI engineer in an interview?

Give a time-boxed work sample that mirrors the real job: build a small retrieval task and write an evaluation set to measure it. Then have a senior engineer walk through the code and extend it live. Judge the quality of the eval, the failures the candidate found and how they explain trade-offs.

### Where do I find AI engineers to hire?

Combine referrals, public work and direct search. Ask your engineers and advisors who has shipped LLM features, read open-source and technical write-ups for people building what you need, and use a people-search tool to find them by shipped work. Job posts alone attract many applicants but few experienced ones.

### How much does it cost to hire an AI engineer?

Pay varies widely by location, stage and seniority, and public sources disagree, so check a named compensation survey rather than a single blog figure. Beyond salary, budget for recruiting time, a paid work sample if you use one, and the model API costs the engineer will incur while building your feature.

### Do I need a PhD to hire an AI engineer?

No, not for product work. An AI engineer building LLM features needs strong software engineering, evaluation discipline and good judgment, and a PhD is neither required nor a reliable predictor. A research or custom-model role is different, and there advanced training can matter. Match the credential to the work, and test the work.
