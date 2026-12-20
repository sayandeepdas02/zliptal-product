---
title: 'Boolean search for recruiters: copy-paste strings and what natural-language search does better'
metaTitle: 'Boolean search for recruiters: strings that work'
description: 'Boolean search for recruiters explained: operators, copy-paste strings for engineers, GTM and designers, X-ray searches, and where plain-English search wins.'
date: '2026-12-17'
author: 'Sayandeep Das'
category: 'Guides'
featured: false
keywords:
  - 'boolean search for recruiters'
  - 'linkedin x-ray search'
  - 'boolean search strings examples'
  - 'natural language candidate search'
  - 'github boolean search'
takeaways:
  - 'Boolean search is a way of typing operators (AND, OR, NOT, quotation marks and parentheses) so a search box returns only the profiles that match your exact logic.'
  - 'A reliable string has three layers: a group of job-title synonyms, a group of must-have skills and a short exclusion list, each wrapped in parentheses.'
  - 'Boolean gives you control and repeatability, but it misses people who describe the same work in different words, which is where plain-English search tools do better.'
  - 'Platforms restrict scraping and automated collection, and privacy law such as the GDPR applies once you store or email someone you found, so keep searches manual and records minimal.'
---

**Boolean search for recruiters** is the technique of combining keywords with operators such as AND, OR and NOT so a search box returns only the profiles you want. It is still the most precise way to search LinkedIn, Google and GitHub, and a handful of copy-paste strings will get most founders and first-time recruiters to a decent shortlist in under an hour.

This guide gives you the operators, a method for building strings, ready-to-use examples for three roles, and an honest look at where Boolean breaks and plain-English search does better. We make Zliptal, an ATS with a plain-English sourcing tool on the Max plan, so we say clearly where it fits and where it does not.

## What is Boolean search for recruiters?

Boolean search is a query language, named after the mathematician George Boole, built on three logical operators. AND requires both terms, OR accepts either, and NOT excludes a term. Quotation marks keep a phrase together, and parentheses group terms so the search engine reads them in the order you intend.

The same ideas work across platforms, but the syntax differs slightly.

| Operator | What it does | Example | Platform notes |
|---|---|---|---|
| AND | Both terms must appear | `Python AND Postgres` | LinkedIn needs capitals. Google treats a space as AND |
| OR | Either term may appear | `"backend engineer" OR "software engineer"` | Capitals on LinkedIn and Google |
| NOT | Excludes a term | `NOT intern` | LinkedIn uses NOT. Google uses a minus sign: `-intern` |
| "Quotes" | Matches the exact phrase | `"product designer"` | Works on LinkedIn, Google and GitHub |
| (Parentheses) | Groups terms | `(Go OR Golang) AND Kubernetes` | Works on LinkedIn and Google |
| site: | Limits Google to one domain | `site:github.com` | Google only (the basis of X-ray search) |

Each platform changes its search behaviour from time to time, and it does not always say so. Treat any string in this post as a starting point and test it on a role you already understand.

## How do you build a Boolean string that works?

Build the string in layers, one idea at a time, and test after each layer. A string that is too long on the first try is almost always wrong in a way you cannot see.

1. **Write down the target in one sentence.** Example: "A backend engineer in Berlin who has worked at an early-stage startup and writes Go."
2. **List title synonyms and group them with OR.** People with the same job carry different titles: `("backend engineer" OR "software engineer" OR "software developer")`.
3. **Add the must-have skills as a second group.** Use synonyms inside the group: `(Go OR Golang)`. Join the groups with AND.
4. **Add context signals as a third group.** Stage, industry or product type: `(startup OR "early stage" OR "Series A")`.
5. **Exclude the noise last.** Add a short NOT list for titles you do not want, such as `NOT (intern OR recruiter OR "engineering manager")`. Every NOT term can also remove a good candidate, so keep the list short.
6. **Test and adjust the size of the result.** If you get thousands of results, add a layer. If you get a handful, remove one AND group or add synonyms to an OR group.

Here is the template to fill in:

```text
(title one OR title two OR "title three")
AND (skill one OR skill two)
AND (context one OR "context two")
NOT (excluded title OR "excluded phrase")
```

### A worked example of narrowing

Illustrative numbers, to show the logic and not a benchmark. Suppose the title group alone returns 40,000 profiles in your location. Adding the skill group cuts that to 6,000. Adding the stage group cuts it to 900. Adding the exclusions cuts it to 700. That is still too many to read, so you add a second location term or a seniority term until you reach a list of 50 to 150 profiles you can actually skim. The aim is a list you can read, not the smallest possible list.

## Copy-paste Boolean strings by role

Paste these into the keyword box of a people search, then change the skills and location to match your role. They are examples to adapt, not guaranteed results.

### Software engineer

```text
("software engineer" OR "backend engineer" OR "software developer")
AND (Python OR Go OR Golang)
AND (Postgres OR PostgreSQL)
AND (startup OR "early stage" OR "Series A")
NOT (intern OR recruiter OR "engineering manager")
```

Swap the language group for the stack you hire on. If you are hiring your first engineer, our guide to [how to hire your first engineer](/blog/how-to-hire-your-first-engineer) covers what to look for before you start searching.

### GTM engineer

```text
("GTM engineer" OR "growth engineer" OR "revenue operations engineer" OR "marketing operations engineer")
AND (Clay OR HubSpot OR Salesforce OR Apollo)
AND (Python OR SQL OR Zapier OR n8n)
NOT (recruiter OR intern OR "sales development")
```

GTM engineer is a newer title, so the synonym group matters more here than for software engineers. If you are still defining the role, read how to [hire a GTM engineer](/blog/how-to-hire-a-gtm-engineer).

### Product designer

```text
("product designer" OR "UX designer" OR "product design")
AND (Figma OR "design systems")
AND (B2B OR SaaS)
AND (portfolio OR Dribbble OR Behance)
NOT (intern OR "graphic designer" OR "interior design")
```

Designers often put their portfolio link in their profile, so a portfolio term acts as a quality filter. It also removes people who do not list one, so drop it if your results run thin.

## How does LinkedIn X-ray search work?

X-ray search uses Google, not LinkedIn, to search public profile pages. The `site:` operator tells Google to return results only from one domain, so you can apply Boolean logic that LinkedIn's own search may not support. A typical string looks like this:

```text
site:linkedin.com/in/ ("backend engineer" OR "software engineer")
(Python OR Golang) ("Berlin" OR "Berlin, Germany") -intern -recruiter
```

Three cautions apply. First, Google's coverage of LinkedIn profiles is partial and changes without notice, so X-ray results are a sample, not the full set. Second, you only see the public snippet, so you still open the profile to judge it. Third, LinkedIn's User Agreement prohibits automated scraping and bots. Typing a search into Google is not scraping, but tools that harvest profiles automatically can breach the terms and can get accounts restricted. Keep your searching manual and check the current terms before you rely on any tool.

## How do you use Boolean search on GitHub?

GitHub has its own search qualifiers, so you rarely need X-ray for it. Open the user search and combine qualifiers for location, language and activity:

```text
type:user location:berlin language:go followers:>20 repos:>5
```

Qualifiers narrow the pool by where someone says they live, the language of their repositories, and how established their account is. Followers and repository counts are crude signals, so use them to build a list and then read the actual work: merged pull requests, issue discussions and the quality of the code. For more channels beyond search, see [how to find passive candidates](/blog/how-to-find-passive-candidates).

GitHub's Acceptable Use Policies prohibit using information taken from the service for spam, including unsolicited emails and selling personal information to recruiters, whether gathered by scraping, the API or other means. Do not harvest email addresses in bulk. Reach out through a channel the person publishes for that purpose, and keep messages individual and relevant.

## Where does Boolean search break?

Boolean search is exact, which is both its strength and its weakness. It finds what you describe and nothing else.

- **Vocabulary gaps.** Someone who writes "built our data platform in Rust" does not match a string that asks for "backend engineer" unless you thought of every phrasing.
- **No ranking.** Results come back in whatever order the platform chooses, not by how well they fit your brief.
- **Brittle strings.** One missing quotation mark or a mistyped operator can silently change the result.
- **Maintenance.** A string that worked last quarter can return different results after a platform update.
- **Skill to write.** Good strings take practice, which is a real cost when a founder recruits once or twice a year.

## What is natural-language candidate search, and when is it better?

Natural-language candidate search lets you describe the person in ordinary words and returns matches without you writing operators. The tool turns your description into filters or a semantic query and, in most products, ranks the results. It helps most when titles are inconsistent, the role is new, or you do not know the vocabulary of the field.

| Question | Boolean search | Natural-language search |
|---|---|---|
| Control and repeatability | High: the same string gives comparable results | Lower: the tool interprets your words |
| Handles different wording for the same work | Only if you list every synonym | Usually better |
| Ranked results | No | Often, with a match score |
| Learning curve | Real | Low |
| Works across several sources | Per platform | Depends on the tool's data |
| Cost | Free to use the search boxes, though recruiter-tier tools cost money | Usually paid, per seat or per plan |

A few tools offer this. Juicebox, formerly PeopleGPT, searches a large database of profiles in plain English and has a no-cost tier plus paid per-seat plans (see our [Juicebox alternatives](/blog/juicebox-alternatives) guide and the [best candidate sourcing tools](/blog/best-candidate-sourcing-tools) comparison for prices as of November 2026). Zliptal's TalentGPT, on the Max plan, turns a plain-English description into filters you can edit, ranks people with a visible match score and lets you reach out from the same screen where you manage your pipeline. It is a compact tool for a small team's own roles, with a smaller reach than dedicated sourcing platforms, and it is not a replacement for a full-time sourcer's database.

We have not run a controlled head-to-head test of Boolean against plain-English tools, so we do not claim one finds more qualified people than the other. You can run your own in an afternoon:

1. Pick three roles you know well.
2. Run a Boolean string and a plain-English search for each.
3. Read the first 20 results from each and count the people you would genuinely contact.
4. Note how long each search took to write and refine.

Choose the approach that gives you more good people per hour.

## When should you use which?

| Situation | Better choice | Why |
|---|---|---|
| Common title, clear skills | Boolean | Precise, repeatable and cheap |
| New or inconsistent title | Natural language | Catches wording you did not think of |
| You need to repeat the same search monthly | Boolean | A saved string is auditable |
| You hire once or twice a year | Natural language | No syntax to relearn |
| You want a ranked shortlist | Natural language | Match scores sort the list |
| Searching a niche site or community | Boolean with `site:` | Plain-English tools rarely index it |

## What are the rules on etiquette, platform terms and privacy?

Sourcing is subject to three layers of rules, and none of them is optional. This is general information, not legal advice; check with counsel for your situation.

- **Platform terms.** LinkedIn's User Agreement and GitHub's Acceptable Use Policies restrict automated collection and bulk messaging. Search manually and avoid scrapers.
- **Privacy law.** Under the EU and UK GDPR, if you collect someone's personal data from a source other than the person, Article 14 requires you to tell them who you are, why you hold their data and their rights, no later than one month after you obtain it, or at your first contact if you use the data to contact them. You also need a lawful basis, and legitimate interests is the one recruiters usually rely on. Other regions, including California, have their own rules.
- **Email rules.** Commercial email laws such as the US CAN-SPAM Act require accurate sender details and a working opt-out for messages they cover. Whether a recruiting message counts as commercial depends on its content, so a clear opt-out and your real identity are a safe default.

Keep a record of where each person came from, collect only what you need, and delete it when the search ends. If you work in the EU, our guide to [AI hiring laws](/blog/ai-hiring-laws) covers the separate rules on automated decisions.

## Try Zliptal for sourcing and screening

If you want a plain-English search without managing a separate tool, Zliptal's Max plan includes TalentGPT sourcing next to your ATS, with every applicant scored from 0 to 10 and the reasoning written out. It is paid-only, with no self-serve trial, and it does not have the database depth of a dedicated sourcing platform. [Create your Zliptal workspace](/sign-up) and compare it with your own Boolean strings on a live role.

## Frequently asked questions

### What is Boolean search in recruiting?

Boolean search is a way of combining keywords with the operators AND, OR and NOT, plus quotation marks and parentheses, to find profiles that match exact criteria. Recruiters use it on LinkedIn, Google and GitHub to build precise candidate lists. It is repeatable and free to use, but it only finds the wording you type.

### What are the main Boolean operators for LinkedIn?

LinkedIn's search accepts AND, OR and NOT in capital letters, quotation marks for exact phrases and parentheses for grouping. Use OR inside parentheses for synonyms and join the groups with AND. Test long strings, because platforms can change how they read operators and may ignore parts of a very long query.

### Is LinkedIn X-ray search still worth using?

It is worth trying, with limits. X-ray search uses Google to search public LinkedIn profile pages, so you get a partial sample and only see public snippets. It can surface people your LinkedIn search does not, but coverage changes, so test it on a role you know and do not rely on it alone.

### Is Boolean search obsolete now that AI search exists?

No. Boolean is still the most precise and repeatable method, and it works on sites that plain-English tools do not index. Natural-language tools are better when titles vary or you want a ranked list. Many recruiters use both: Boolean for known roles, plain English for new or fuzzy ones.

### Can I search GitHub for candidates?

Yes. GitHub's user search supports qualifiers such as location, language and followers, and you can read the public work of anyone you find. However, GitHub's Acceptable Use Policies bar using its data for spam, including unsolicited bulk email to recruit. Contact people individually through channels they publish for that purpose.
