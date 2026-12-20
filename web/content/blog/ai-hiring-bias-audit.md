---
title: 'AI hiring bias audit: a worked four-fifths rule example for small employers'
metaTitle: 'AI hiring bias audit: four-fifths rule example'
description: 'Run a first AI hiring bias audit in a spreadsheet: a worked four-fifths rule example with impact ratios, formulas, small-sample limits and next steps.'
date: '2026-12-16'
author: 'Sayandeep Das'
category: 'Guides'
featured: false
keywords:
  - 'ai hiring bias audit'
  - 'four fifths rule example'
  - 'adverse impact analysis hiring'
  - 'how to audit ai hiring tool'
  - 'impact ratio calculation'
takeaways:
  - "An AI hiring bias audit starts with one comparison: the rate at which each group moves forward, divided by the rate of the group that moves forward most often. Under the four-fifths rule, a ratio below 0.80 is generally treated as evidence of adverse impact."
  - "You can run this first check in a spreadsheet in about twenty minutes if you have applicant counts and a voluntary demographic self-identification for each stage."
  - "A flag is a prompt to investigate, not a verdict. With small numbers a few candidates can swing the ratio, so pair it with a significance test and look at the reasons behind the gap."
  - "A spreadsheet check is not a legal safe harbour and is not the independent audit that rules such as New York City's Local Law 144 require. This is general information, not legal advice."
---

An **AI hiring bias audit** checks whether a screening tool, or your process around it, moves candidates from one group forward at a noticeably lower rate than another. The simplest version needs no data science: count who applied, count who advanced, and compare the rates. This guide walks through that check with a worked example, the spreadsheet formulas and what to do with a flag.

We make Zliptal, an applicant tracking system (ATS) that scores applicants with AI, so we have an interest in this topic. The method below works on any tool or any manual process. It is general information, not legal advice; check with counsel before relying on it.

## What is the four-fifths rule?

The four-fifths rule, also called the 80% rule, is a rule of thumb in the US Uniform Guidelines on Employee Selection Procedures, issued in 1978 by the federal agencies that enforce equal employment law, including the Equal Employment Opportunity Commission (EEOC). It says a selection rate for a race, sex or ethnic group that is less than four-fifths (80%) of the rate for the group with the highest rate will generally be regarded as evidence of adverse impact.

The guidelines add three qualifications. Smaller differences can still matter where they are significant in both statistical and practical terms. Larger differences may not count as adverse impact when they rest on small numbers and are not statistically significant. And the rule is a practical screening device, not a legal definition. It appears in section 1607.4 of Title 29 of the Code of Federal Regulations.

## Two terms you need: selection rate and impact ratio

**Selection rate** is the number of people in a group who advance, divided by the number in that group who applied. If 30 of 100 applicants advance, the selection rate is 30%.

**Impact ratio** is a group's selection rate divided by the highest group's selection rate. If the top group advances at 30% and another group at 24%, the second group's impact ratio is 24 / 30 = 0.80. That is exactly at the four-fifths line.

New York City's Local Law 144 uses the same idea. Its rules define the impact ratio as a category's selection rate divided by the selection rate of the most selected category. For tools that give each candidate a score instead of a pass or fail, they also allow a scoring rate: the share of a category scoring above the median score of the whole sample, compared with the highest category. The law applies to automated employment decision tools used for hiring or promotion decisions in the city, and it requires an independent bias audit within the year before use, a published summary and notice to candidates. The same rules say audits must cover sex, race and ethnicity categories and their intersections.

## What you need before you start

You need three columns of data for the stage you want to check:

- **Group.** A voluntary demographic self-identification collected separately from the application and never shown to the people deciding. Use the categories you can lawfully and sensibly collect, such as sex and race or ethnicity categories used in US equal employment reporting.
- **Applied.** How many people in each group reached that stage.
- **Advanced.** How many of them moved forward.

Pick a stage and a period, for example "everyone who applied to any role in the last six months and was screened by the tool". Decide in advance what "advanced" means. With an AI score, it is usually "scored at or above the number you use to prioritise", such as 7 out of 10. Zliptal does not currently store applicant demographics, so if you use it you would collect self-identification in a separate form and join it to your records yourself. Most tools are the same, which is why this step takes longest.

## A worked four-fifths rule example

These numbers are illustrative, not real data. A 10-person company screened 200 applicants for open roles over six months, and prioritised anyone scoring 7 or higher. Applicants are grouped into three groups, A, B and C, standing in for whichever categories you collect.

| Group | Applied | Advanced | Selection rate | Impact ratio | Result |
|---|---|---|---|---|---|
| Group A | 100 | 30 | 30 / 100 = 30.0% | 30.0 / 30.0 = 1.00 | Highest rate |
| Group B | 60 | 15 | 15 / 60 = 25.0% | 25.0 / 30.0 = 0.83 | Above 0.80 |
| Group C | 40 | 7 | 7 / 40 = 17.5% | 17.5 / 30.0 = 0.58 | Below 0.80 |

The overall selection rate is 52 / 200 = 26%. Group A has the highest rate, so it is the benchmark. Group B clears the four-fifths line at 0.83. Group C falls well below it at 0.58, so the check flags Group C.

### Why a flag is not a verdict

Now test how stable the flag is. Group C has only 40 applicants. If Group C had advanced at Group A's rate of 30%, 12 would have moved forward, not 7. The gap is five people. If just 4 more Group C applicants had advanced (11 of 40 is 27.5%), the impact ratio would be 27.5 / 30.0 = 0.92, and the flag would vanish.

A significance test makes the same point more formally. Fisher's exact test is a standard way to ask whether a gap this size could plausibly be chance. By our calculation, comparing Group A (30 of 100) with Group C (7 of 40) gives a two-sided p-value of about 0.14, which is above the 0.05 level people commonly use. So the data suggest a gap but do not prove one. That matches the Uniform Guidelines' warning about small numbers.

What to do with that result is the next section. Neither "ignore it because it is not significant" nor "panic" is right.

## The spreadsheet formulas

Put your groups in rows 2 to 4, applicants in column B and advanced counts in column C. Paste these formulas into row 2 and fill down.

```text
Column A: Group name
Column B: Applied
Column C: Advanced

D2:  =C2/B2                          (selection rate)
E2:  =D2/MAX($D$2:$D$4)              (impact ratio)
F2:  =IF(E2<0.8,"Review","OK")       (four-fifths flag)
```

If your tool gives each candidate a numeric score instead of a pass or fail, you can calculate the scoring rate used in New York City's rules. Put each candidate's group in column H and score in column I, then use:

```text
Median of all scores:   =MEDIAN($I$2:$I$201)
Scoring rate, Group C:  =COUNTIFS($H$2:$H$201,"Group C",$I$2:$I$201,">"&MEDIAN($I$2:$I$201))/COUNTIF($H$2:$H$201,"Group C")
Impact ratio:           =[scoring rate of the group] / MAX([scoring rates of all groups])
```

Run it once per stage of your funnel. The Uniform Guidelines say that when the overall process shows adverse impact, you should look at its individual components. A gap at the application screen may be invisible at the interview stage, and the reverse.

## What to do with a flag

A flag tells you where to look. Work through these steps in order.

1. **Check the data.** Are group labels accurate? Did one role with an unusual applicant pool drive the result? Re-run the numbers by role.
2. **Check the sample.** Count how many people would have to change outcome for the ratio to pass. If it is a handful, treat the result as a prompt, not a finding.
3. **Read the reasons.** Open the written scores and reasons for a sample from the flagged group and the benchmark group. Look for patterns tied to a rule, not to the job.
4. **Check each input to the score.** Rules for location, pay expectations and education can disadvantage groups. Our post on [explainable AI hiring](/blog/explainable-ai-hiring) lists every input to our own score and where we think it is weak.
5. **Change one thing at a time.** Adjust a weight, a cut-off or a job requirement, then re-run on the same data and see whether the ratio moves.
6. **Write it down.** Keep the date, the data, the decision and the reason. A record of looking and acting is worth more than a clean-looking number.

If the gap persists after you have ruled out data errors, stop using that input or that cut-off as a gate, and take advice.

## What this check cannot tell you

A spreadsheet check is a smoke alarm, not an inspection. Know its limits:

- **Small samples.** Under about 30 applicants in a group, one person can swing the result. Combine periods or roles, or treat the output as directional only.
- **Intersections.** Checking sex and race separately can miss a gap that only shows for, say, women in one race category. Local Law 144's rules require intersectional categories for covered audits, and a small employer rarely has the numbers to test them.
- **Missing demographic data.** Self-identification is voluntary. If many applicants decline, your groups are incomplete, and you cannot tell whether the decliners differ.
- **The rule of thumb itself.** The four-fifths rule is a screening device, and passing it does not mean a process is lawful. Failing it does not mean unlawful either.
- **What it measures.** It checks outcomes, not whether the tool is accurate or whether the criteria relate to the job.
- **No safe harbour.** Passing your own check does not satisfy any audit requirement or protect against a claim.

Legal context also changes. An executive order in April 2025 told federal agencies, including the EEOC, to stop using disparate-impact theories to the extent possible. Commentators note that private plaintiffs and state and local rules remain in play, and AI hiring litigation such as *Mobley v. Workday* alleges age discrimination by a vendor's tool; that is an allegation, not a finding. Our overviews of [AI hiring laws](/blog/ai-hiring-laws) and the [AI hiring compliance checklist](/blog/ai-hiring-compliance-checklist) cover the landscape in general terms.

## When an AI hiring bias audit needs an independent auditor

Hire one when a law requires it, when the stakes are high or when your own check keeps flagging something you cannot explain. Specifically:

- You use an automated tool to screen candidates for jobs located in New York City, where Local Law 144 requires an independent audit and a public summary.
- A flag persists after you have corrected data and adjusted the tool.
- You hire in volume, so small differences affect many people.
- A candidate, regulator or customer asks for evidence.
- You are about to adopt a new tool and want a baseline.

An independent auditor can test intersectional categories, use proper statistics and issue a report you can publish. Ask a vendor whether one has audited their tool, and when. For how a tool should show its reasoning in the first place, read our guide to [AI resume screening](/blog/ai-resume-screening).

## Try Zliptal to see every score's reasoning

If you want to audit a screening tool, you need to see why each candidate scored as they did. Zliptal shows the six sub-scores, the weights and the written strengths and concerns for every applicant, at one flat price for the whole team. It has no self-serve trial and no demographic reporting, so you would run the check above on exported data. [Create your Zliptal workspace](/sign-up) to test it on a live role.

## Frequently asked questions

### What is the four-fifths rule in hiring?

The four-fifths rule says a group's selection rate below 80% of the highest group's rate is generally treated as evidence of adverse impact. It comes from the 1978 Uniform Guidelines on Employee Selection Procedures. It is a rule of thumb, and the guidelines note that small numbers and statistical significance also matter.

### How do you calculate an impact ratio?

Divide each group's selection rate by the highest group's selection rate. Selection rate is the number who advance divided by the number who applied. For example, 25% divided by 30% is 0.83, which clears the four-fifths line of 0.80. New York City's rules also define a scoring-rate version for tools that score candidates.

### Do small employers need an AI hiring bias audit?

Not always. New York City's Local Law 144 requires an independent bias audit for covered tools used for jobs in the city, regardless of employer size. Elsewhere, no single rule applies to every employer, but running a basic check on your own data is sensible. Ask counsel what applies to you.

### Does passing the four-fifths rule mean my AI tool is fair?

No. It is a screening rule of thumb about outcomes, not a safe harbour. A process can pass and still be unlawful or inaccurate, and it can fail for reasons such as a small sample. Treat a pass as one data point and keep reading reasons.

### How many candidates do I need for a meaningful result?

There is no magic number, but results are unstable when a group has fewer than about 30 people, because a few outcomes change the ratio. Combine roles or periods, apply a significance test such as Fisher's exact test, and treat small-sample results as directional.

### Can I run an AI hiring bias audit myself?

You can run a first check yourself with applicant counts and voluntary self-identification, as shown above. It will not replace an independent audit where one is required, and it cannot test intersectional categories well at small scale. Use it to find questions, then escalate.
