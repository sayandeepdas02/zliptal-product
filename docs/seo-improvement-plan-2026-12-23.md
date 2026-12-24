# Plan: get the 25 pages into the top 5 and into AI answers (23 Dec 2026)

Built from: the three earlier reports in this folder (`seo-serp-gap-report-2026-12-22.md`, `seo-serp-reconciliation-2026-12-23.md`, the live Google check you pasted), your Search Console exports, a read of the repo's blog rules and code, and a fresh round of data research (section 4). Nothing in this plan has been implemented yet.

## 1. What this plan can and cannot deliver

- **Clicks are about rank, and rank on broad queries is about links.** Almost every "best ATS", "[vendor] pricing" and "[vendor] alternatives" SERP is held by sites with years of links (G2, Capterra, Zapier, Pin, SelectSoftware, Vendr). Our pages are already longer and fresher than most of what ranks. Adding data will close the content gap and make the pages worth linking to, but it cannot by itself move a two-month-old domain from position 60 to position 5. I would not promise top 5 on every query. Realistic targets are in section 8.
- **AI search is the more winnable goal.** ChatGPT, Claude and Perplexity cite pages that answer directly, carry specific numbers with sources, and were updated recently. Those are things we control. The research on this is mixed, so I treat it as likely, not proven (section 3).
- **A data layer is the right lever.** Competitors that rank with thin pages win on domain strength. Competitors that win with strong pages (Pin, Geekflare, Toolradar, HeroHunt) win with sourced numbers, dated price tables and original tests. That is what we can copy and beat.

## 2. Why we are not in the top 5, in one table

| Cause | Evidence | Fixable by content? |
|---|---|---|
| Authority (links, domain age) | Domain launched Oct 2026, no known backlinks. Weak pages (Workable 2023 posts, Money.com) still rank above us | Only indirectly: linkable assets (calculators, datasets, tests) |
| Pages were rewritten on 21 Dec and Google has not recrawled | `ats-pricing` snippet in Google is still the 27 Nov version | Yes: request indexing, then wait 2 to 3 weeks |
| Thin evidence | No sourced numbers up top, no dated price tables, no screenshots, no first-party tests | **Yes. This plan.** |
| Query wording | "ATS cost", "applicant tracking system pricing" not in our titles or H2s | Yes |
| Wrong query for the page | Metaview and iCIMS alternatives, "what is an ATS", bare "ai interview tools" | Retarget or drop |
| Cannibalization | `best-ats-for-small-business` vs `best-applicant-tracking-systems` | Yes |
| Future dates | Six posts were dated after today | Fixed in a commit, **not yet deployed** (section 9) |

## 3. What the research says about AI search

Findings from this session's searches. Most come from vendor studies and blog write-ups, so treat the numbers as directional.

| Claim | Support | How I use it |
|---|---|---|
| Recently updated pages are cited more | Strongest and most consistent: one 129,000-domain analysis (SE Ranking) found pages updated within three months averaged about 6 citations against 3.6 for older pages | Honest `updated` dates, a visible "checked on" date, and a real refresh every quarter |
| Listicles are heavily cited, but the share is falling | Seer Interactive: listicles were 16.6% of about 2M ChatGPT citations, declining; the ones still gaining had 10 to 20 options, the ones losing had 5 to 8 | Roundups of 10 to 15 options, not 5 |
| Reddit is volatile | Reported share fell from about 3.8% to under 1% of ChatGPT search citations in Aug 2026 | Do not build strategy on Reddit |
| Schema markup helps citations | Contradicted across sources | We already emit BlogPosting, FAQPage, ItemList and BreadcrumbList. Keep, do not invest more |
| Many referring domains correlate with more citations | One study: 350K+ domains averaged 8.4 citations vs 1.6 | Links matter for AI search too |
| Peer-reviewed GEO work (Aggarwal et al., KDD 2024) | Found that statistics and quotations help | Put one sourced number and one named source near the top of every page |

Already in place and working for us: `llms.txt` and `llms-full.txt` (built from the same content as the pages), and `robots.txt` that explicitly allows GPTBot, ClaudeBot, OAI-SearchBot, Claude-SearchBot, PerplexityBot and others. The live check found our SAP page cited twice in a Google AI Overview, so this already works on one page.

## 4. Data bank: what I verified and what I could not

Every number we add must carry a source name, a year and a checked-on date. Status here is what I could confirm in this session.

| Data point | Status | Notes |
|---|---|---|
| SHRM 2025 average cost per hire: **$5,475** nonexecutive, **$35,879** executive; executive about 7x | **Verified** on SHRM's press release (15 Oct 2025) | Survey fielded 9 Jan to 3 Mar 2025, 2,371 members responded, unweighted, oversampled VP and above. Averages only, with no medians in the release |
| SHRM medians: $1,200 nonexecutive, $10,625 executive (2025); $1,300 and $15,000 (2026 brief) | **Unverified.** Came from a search summary. SHRM's data brief is member-gated and the page I fetched showed no figures | Do not publish until someone with SHRM access confirms |
| SHRM: recruiting is 26% of HR budget on average (median 20%, 25th pct 10%, 75th pct 39%); only 20% of organizations track quality of hire | **Verified** (same press release) | Good for the cost-per-hire and recruiting-metrics pages |
| Greenhouse median contract about **$26,500 to $27,000** a year (Vendr). Snapshots differ: $27,000 (712 purchases), $26,553 (891), $26,646 (866); range about $10,200 to $75,900 | **Partly verified.** Vendr's own page was not fetched; numbers come from search results and third-party posts | Present as "about $26,500 to $27,000 per Vendr, snapshot varies". A lower $12,250 median from PriceLevel (2025, different tracker) also exists. Re-read Vendr live before publishing |
| LinkedIn Recruiter Lite: 30 InMails per seat per month, up to 70 more purchasable per seat, 120 banked cap, up to 5 seats, 3rd-degree network, 20 search filters, monthly or yearly, cancel any time, free trial for first-time buyers | **Verified** on LinkedIn's help page | |
| LinkedIn Recruiter Lite price ($170 a month or $1,680 a year, $270 a month for extra seats) | **Not confirmed.** A search summary said LinkedIn's help page lists this. The page itself shows no prices; it sends you to the Recruiter Lite sales page, which I did not read | **I was wrong to repeat this earlier.** Capture it from LinkedIn's sales page on a dated visit before using it |
| Greenhouse Harvest API v1/v2 is deprecated and **removed 31 Aug 2026**; migrate to Harvest v3 | **Verified** on Greenhouse's Harvest docs banner | That date has passed. v3 auth (OAuth or not) is unknown; check Greenhouse's v3 docs |
| Fortune 500 ATS use: 97.4% (2026), 97.8% (2025), 98.4% (2024) per Jobscan | **Unverified** beyond search results | Jobscan notes the rest may use in-house systems. Older "99%" figures are out of date |
| SHRM: 43% of organizations used AI in HR tasks in 2025, up from 26% in 2024 | **Unverified** (search summary of SHRM's page) | A separate 51% "AI in recruiting" figure is only sourced to a SHRM India blog; skip it |
| EU AI Act: employment AI is high-risk; deadline moved from 2 Aug 2026 toward 2 Dec 2027 | **Unconfirmed.** Sources conflict on whether the delay was adopted | Check the EU Official Journal before our AI-law pages state any date |
| Workable $299 / $599 / $719 a month (1 to 20 employees, annual); add-ons; AI credits | **Verified earlier** on Workable's own page | Re-check on the day we publish |
| Ashby $400 a month at 11 to 25 employees; 10% annual discount; SSO $100 a month | **Verified earlier** on Ashby's page. The full $300 to $900 ladder rests on one third-party source (Yardstick) | Re-check each band |
| iCIMS: Vendr median about $9,771 vs Pin's $20,781 average vs SpendHound SMB $11,111 | **Conflicting third-party figures** | Show all three with sample sizes and dates |

## 5. House rule that shapes the work

`web/scripts/check-blog.mjs` fails any post that links to another company's site ("we do not link to other sites"; comment: it would give them a backlink). So the earlier finding "zero outbound citations" is deliberate policy, not an oversight.

- **Default in this plan: keep the rule.** Cite by name, document title and year in the text (for example, "SHRM 2025 Benchmarking Survey, published 15 Oct 2025"), and add a plain-text "Sources and method" block at the end of each post. AI engines read names and numbers, so most of the benefit survives without links.
- **Decision for you:** a rule allowing links to primary sources only (SHRM, vendor pricing pages, government and regulator pages) is the usual practice, and makes our numbers checkable. It costs a small amount of link equity to those sites. If you want it, the change is one rule plus a whitelist.

## 6. The upgrade kit applied to every page

1. **Answer first with a number.** First 100 words: the direct answer, one sourced figure, source name and year.
2. **Key numbers table** near the top: figure, source name, year, "checked on" date.
3. **Dated price tables.** Every price carries the date we read it. Read prices from the vendor's own page and store them in one file so all pages update together. The repo already has a price-fill mechanism for Zliptal's own prices (`fillPrices`); a vendor-price ledger would be the same idea.
4. **Sources and method** section in text (section 5).
5. **Original evidence**, where we can produce it: price-capture log, hands-on timed tests, counts from vendor directories. These are what other sites link to.
6. **Honest freshness:** set `updated` whenever content really changes, show it on the page, standardise the year in titles. Refresh each page quarterly.
7. **Roundups of 10 to 15 options** with a "best for", price and free-plan column.
8. **Screenshots** of our own product and of public pricing pages with a capture date. 22 of the 25 target pages have none.
9. **Query-wording H2s** (the phrases in section 7) so one page covers each phrasing variant.
10. **Calculators** (ATS cost, cost per hire): none of the pages I read has one. They are also the best link magnets.

## 7. Page by page (25)

Priority A = closest to page 1 or fastest to improve. B = good content, authority-limited. C = reframe or deprioritise. "Add" lists the data and sections; "Do" lists structural changes.

### Priority A

**13. icims-pricing** (14.6 avg, 25 impr.)
Add: a source table showing Vendr median $9,771, Pin $20,781 and SpendHound SMB $11,111, each with sample size and date, plus a plain "why they differ" paragraph; implementation-fee range (Pin quotes $15,000 to $25,000, unverified); notice-period and renewal-escalator terms from iCIMS's own agreement (read it first).
Do: put the range and its sources in the first 100 words.

**23. easiest-ats-to-use** (7.1 avg for question forms)
Add: a timed test, same setup for 5 to 8 tools: minutes from sign-up to first live job, number of clicks, screen-recorded and dated. Publish the protocol.
Do: "how we measured easy" box; screenshots. Nobody else measures this.

**11. cost-per-hire** (44 avg, 41 impr.)
Add: SHRM 2025 averages ($5,475 and $35,879) with year and sample; the 7x gap; recruiting budget 26% of HR budget (median 20%); only 20% track quality of hire. Add medians only after verifying them. Worked examples for 5, 20 and 50 hires a year.
Do: build the cost-per-hire calculator; move the sourced figure above the definition; the date is now fixed in the commit.

**4. recruiting-software** (8.6 avg, 0 clicks)
Add: a "types of recruiting software" table (ATS, CRM, sourcing, AI screening, interview intelligence) with price and who it is for.
Do: first read Search Console by country and device for "best recruiting software". If the position is non-US, the live-check discrepancy is explained and the page is fine.

**24. tools-that-integrate-with-greenhouse** (position 26 live, 10 in question set)
Add: a "what changed on 31 Aug 2026" section: Greenhouse removed Harvest v1/v2 and moved to v3, so older integrations had to migrate. Check v3 docs for auth before stating it. Keep a short BigQuery and BI section (we rank 3.4 for one long query); skip a standalone page.

**19. tools-that-integrate-with-lever** (position 8 live)
Add: sync-direction column (one-way or two-way), a "connect Lever without a native integration" section (Zapier, Workato, Make, API), FAQ from 3 to 8 questions.

**5. tools-that-integrate-with-sap-successfactors** (position 4 live, cited in AI Overview)
Add: for each tool, certified by SAP, API-based or custom, with the date checked. Keep the honest line that Zliptal connects through webhooks, not a certified connector.
Do: protect it. Do not rewrite it heavily.

**14. ashby-pricing**: add Plus and Enterprise ranges (Vendr, with n and date), SMS and SSO add-on prices, dated screenshot of Ashby's pricing selector; verify all five bands.
**15. workable-pricing**: full headcount-band table (monthly and annual columns), the 2023 to 2026 price history if verifiable, dated screenshot. Official $299 / $599 / $719 stays.
**16. greenhouse-pricing**: first 100 words: "about $26,500 to $27,000 a year median (Vendr, snapshot varies), range about $10,200 to $75,900"; note PriceLevel's lower figure; add a negotiation section and a renewal-escalator example.

### Priority B

**1. ats-pricing** (611 impr., position 66; cached title is stale)
Add: ATS cost by headcount band table (1 to 10, 11 to 50, 51 to 200, 200+) from the vendor ledger; negotiated vs list price; the calculator; short UK and India notes (queries exist).
Do: request indexing now and judge the rewrite after 2 to 3 weeks; use "ATS cost" and "applicant tracking system pricing" in H2s.

**3. best-applicant-tracking-systems** (607 impr., position 54)
Add: Jobscan Fortune 500 figure once verified, one expert or customer quote with permission, screenshot per tool.
Do: cut duplicated sections (what is an ATS, cost, how to choose) and link to those pages.

**2. best-ats-for-small-business** (new)
Do first: URL Inspection, then decide the split with the page above. Then expand 10 tools to 12 to 15 and add a dated price table and a real test log.

**9. best-ats-for-startups** (position 27): add a verified price table (sources conflict on Ashby and JazzHR), 90-day rollout, and 12 or more tools.
**6. best-candidate-sourcing-tools**: 12 to 14 tools, price and free-plan columns, one first-party test: the same role searched in three tools, with counts.
**7. best-ai-applicant-tracking-system**: compliance section (NYC Local Law 144; EEOC; EU AI Act only after checking status), the SHRM 43% vs 26% figure once verified, screenshots of what each tool's AI outputs.
**8. ashby-alternatives**: "Ashby by the numbers" entry-price table, dated, versus alternatives.
**17. juicebox-alternatives**: put "Juicebox PeopleGPT" in title; plan and credit table; G2 score per tool (read live).
**18. best-ai-recruiting-tools**: assistive-to-autonomous maturity levels with an example each; price and free-plan column; one video test.
**20. how-to-find-passive-candidates**: add a "tools" table so the page matches roundup queries; keep GitHub and communities as the unique angle.
**21. linkedin-recruiter-alternatives**: table "what LinkedIn says vs what buyers report" with sources named. Use the verified Lite limits. Capture the price from LinkedIn's sales page first.
**25. ai-interview-tools**: retitle for employer notetakers, add price and ATS-sync table, consent-law table. Check EU AI Act status first.
**10. metaview-alternatives**: capture Metaview's own prices (a third-party source quoted $60, $100 and $150 per agent type; verify), keep the "which part are you replacing" framing.

### Priority C

**12. icims-alternatives**: add migration-cost section only; low priority (enterprise buyer mismatch).
**22. what-is-an-applicant-tracking-system**: keep as hub. Do not chase the head term. Add the Jobscan figure once verified.

### New pages the evidence supports

Integration pages for Workable, JazzHR and Rippling, in the same format as the SAP and Lever pages (Ashby, BambooHR, Greenhouse, Lever and SAP pages already exist). Skip iCIMS and Workday. A "recruitment screening software" page and a "recruiting database software" page, which have impressions and no dedicated target.

## 8. Realistic outcomes

| Group | Pages | Realistic in 2 to 3 months |
|---|---|---|
| Already close | SAP, Lever, Greenhouse integrations, startups | Page 1 for the long-tail phrasing; top 5 plausible for SAP and Lever |
| Short, weak SERPs | iCIMS, Ashby, Workable, Greenhouse pricing; cost per hire; easiest ATS | Page 1 to 2; top 5 only with the calculator and test earning links |
| Head terms | ats pricing, best ATS, best recruiting software | Page 2 to 3. Top 5 needs links, not edits |
| Retargeted | AI interview, Juicebox, passive candidates | Depends on the retitle |

These are judgment calls. I have no ranking data for the rewritten versions.

## 9. Measurement

- **Search Console:** weekly export for the 25 queries, filtered to the US and to all countries, and compared before and after each page's edit date.
- **AI visibility:** a fixed panel of the 25 queries asked in ChatGPT, Claude, Perplexity and Google AI Overviews once a month; record whether zliptal.com is cited and which page. PostHog (already in the app) can count visits from chatgpt.com, claude.ai and perplexity.ai.
- **Refresh log:** one line per page edit, with date and what changed, so cause and effect can be read later.

## 10. Order of work and open decisions

1. Deploy the date fix. **Not done:** the commit exists locally but the push was blocked (section 11).
2. In Search Console: Request Indexing for the pages rewritten on 21 Dec, and read the country split for "best recruiting software".
3. Decide the external-link rule (section 5).
4. Build the vendor price ledger by reading each vendor's own pricing page on one dated visit.
5. Priority A pages, one PR per two or three pages.
6. Calculators and the timed ease test.
7. Priority B pages.
8. Links and listings in parallel (G2, Capterra, Product Hunt, calculator outreach).

## 11. Deploy status

Deploys here are manual: merge a PR to `main`, then run the "Deploy to Cloudflare" workflow with target production. The six future-dated posts were reset to 2026-12-23 in PR #199 (merged), and production was deployed from `main` on 2026-12-23 and 2026-12-24 (smoke test passed; live pages show `datePublished` 2026-12-23). CI skips Markdown-only changes, so `blog:check` was run locally: 0 errors, 18 existing warnings. The page changes in section 7 have not started; each one needs the same merge-then-deploy step before Google can see it.
