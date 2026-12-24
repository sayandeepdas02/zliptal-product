You are doing live SERP research for an SEO gap analysis. You have a real browser, so you can run Google searches and scroll the results. Work through the 25 queries below, in batches of 5, and write one structured block per query.

## Context
- Site: zliptal.com (Zliptal, an AI-native applicant tracking system for small teams). The domain is about two months old with no known backlinks, so authority is the likely main handicap. Do not assume it; report what you see.
- Goal: for each query, find out what Google actually shows and why our page is not on page 1 or 2, so we know what to change.
- If an earlier report (docs/seo-serp-gap-report-2026-12-22.md) is attached, read it first. Use it for context only. Your job is to check it against the real Google results, and tell me where it is wrong.

## Rules
- Search Google in English, United States. Use the exact query text in the table. Note today's date.
- Read-only. Do not log in to anything, click ads, fill in forms or download files.
- If Google shows a CAPTCHA or "unusual traffic" page, stop, tell me, and wait. Do not try to get around it.
- If a page blocks you (403, paywall, cookie wall you cannot dismiss), say so and move on. Do not guess its content.
- Do not invent details. If you did not see it, write "not seen".

## For each query, record this

1. **SERP layout.** Which of these appear and in what order: AI Overview, featured snippet, People Also Ask, shopping or video blocks, forum/Reddit results, "Things to know", related searches. For an AI Overview: summarise what it says in two lines and list the sources it cites.
2. **People Also Ask.** Expand at least 4 questions. Copy every question text and the domain that answers each.
3. **Related searches.** Copy all of them from the bottom of the page.
4. **Top 10 organic results.** For each: position, domain, page title, URL, and one line on what type of site it is (vendor, review directory, media, forum, our own site). Scroll to the very bottom. Then check results 11 to 30 by paging with `&start=10`, `&start=20`, and tell me the position of the first zliptal.com result, or "not in top 30".
5. **Read the top 5 non-directory results** (skip G2, Capterra, Software Advice, GetApp if they block you, but do read them if they open). For each, note: H1, visible published and updated dates, estimated word count, H2 outline, number of products covered, comparison or pricing table (yes/no), screenshots (yes/no), FAQ (yes/no), outbound citations (rough count), author byline, any calculator or original data, and the single most distinctive thing.
6. **Our page.** Open the zliptal.com URL for that query. Note the same things as step 5, plus: does the first 100 words answer the query, and what is the title tag.
7. **Intent check.** In one line: what does Google think this query means (comparison list, pricing figure, definition, how-to, directory)? Does our page match it?
8. **Gap list.** A bullet list of what the top results have that our page lacks, and what ours has that they lack. Be specific (for example "all five show a price table by company size; ours has none").
9. **Verdict.** One of: "winnable in weeks", "winnable with links", "wrong query for this page", "not worth chasing". Give the reason in two lines.
10. **New topics.** Any question or related search that has no page on zliptal.com yet.

## Output format

Write each query as a Markdown block with the numbered headings above. After every 5 queries, stop and show me a summary table (query, our position, SERP type, verdict). Then wait for me to say "continue". At the end, give me:
- a ranked list of the 10 changes most likely to move rankings;
- a list of new page ideas, taken from People Also Ask and related searches, with the question text;
- any query where the earlier report was wrong.

## The 25 queries

| # | Query to search | Our page | Notes |
|---|---|---|---|
| 1 | ats pricing | /blog/ats-pricing | Also check "ats cost" and "applicant tracking system pricing" |
| 2 | best ats for small business | /blog/best-ats-for-small-business | Page is new (20 Dec). Check whether Google shows it or /blog/best-applicant-tracking-systems |
| 3 | best applicant tracking systems | /blog/best-applicant-tracking-systems | |
| 4 | best recruiting software | /blog/recruiting-software | We average position 8.5 here with zero clicks. Look for anything pushing us down |
| 5 | sourcing tools sap successfactors integration | /blog/tools-that-integrate-with-sap-successfactors | |
| 6 | best candidate sourcing tools | /blog/best-candidate-sourcing-tools | |
| 7 | ai applicant tracking software | /blog/best-ai-applicant-tracking-system | |
| 8 | ashby alternatives | /blog/ashby-alternatives | |
| 9 | best ats for startups | /blog/best-ats-for-startups | |
| 10 | metaview alternatives | /blog/metaview-alternatives | |
| 11 | average cost per hire | /blog/cost-per-hire | Note whether any result offers a calculator |
| 12 | icims alternatives | /blog/icims-alternatives | |
| 13 | icims pricing | /blog/icims-pricing | |
| 14 | ashby pricing | /blog/ashby-pricing | |
| 15 | workable pricing | /blog/workable-pricing | |
| 16 | greenhouse ats pricing | /blog/greenhouse-pricing | Also search plain "greenhouse pricing" and note whether the SERP is mixed with physical greenhouses |
| 17 | juicebox alternatives | /blog/juicebox-alternatives | Also search "juicebox ai alternatives" and "juicebox peoplegpt alternatives". Note which Juicebox products appear |
| 18 | best ai recruiting tools | /blog/best-ai-recruiting-tools | |
| 19 | lever integrations | /blog/tools-that-integrate-with-lever | |
| 20 | tools to find passive candidates | /blog/how-to-find-passive-candidates | Also search "how to find passive candidates" and say which intent each shows |
| 21 | linkedin recruiter alternatives | /blog/linkedin-recruiter-alternatives | Record every LinkedIn Recruiter price quoted and its source |
| 22 | what is an applicant tracking system | /blog/what-is-an-applicant-tracking-system | Also check "does an ats reject resumes" and "how does an ats work" |
| 23 | easiest ats to use | /blog/easiest-ats-to-use | |
| 24 | greenhouse integrations | /blog/tools-that-integrate-with-greenhouse | Also check "greenhouse bigquery integration" |
| 25 | ai interview notetaker for recruiters | /blog/ai-interview-tools | Also search "ai interview tools" and say whether results are candidate-prep or employer tools |

All our URLs start with https://zliptal.com. Start with query 1.
