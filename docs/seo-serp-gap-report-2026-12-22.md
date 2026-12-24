# SERP gap report: 25 target pages vs the pages that rank (22 Dec 2026)

Built from four Search Console export sets (8+ word queries, question queries, commercial-keyword queries, AI-keyword queries), our 109 blog posts in `web/content/blog`, a search for each of 25 target queries, and a read of up to five ranking pages per query.

## 1. How this was made, and what it cannot tell you

Read this before acting on anything below.

- **The searches were not run on google.com.** Google blocks automated browsing, and I do not bypass CAPTCHAs. I used a web-search tool (US-only). Its result lists are a good picture of *who* ranks, but the order is approximate and I saw no live rank for our pages. The only rank data for zliptal.com is the Search Console average position.
- **Many strong competitors could not be read.** These returned HTTP 403 to every fetch: G2, Capterra, SAP, Oracle, TechRepublic, Gusto, US Chamber, PeopleManagingPeople, Upwork. A few more returned 404 or the wrong page (two Toggl URLs, Rippling UK, ZoomInfo Greenhouse, Noota). Each section says what was and was not read. "Most beatable" always means "most beatable of the pages I could read". G2 and Capterra almost certainly sit above us on the head queries.
- **Word counts for competitors are estimates.** Dates are as shown on each page or in its schema.
- **Authority is inferred, not measured.** No backlink or domain-rating tool was available. The earlier analysis (`docs/seo-gap-analysis-2026-12.md`) records that the domain launched in October 2026 with no known backlinks. Where I say "authority", that is the likeliest explanation, not a measurement.
- **Search Console cannot show queries with no impressions.** So "questions people ask where we get nothing" (section 5) comes from three sources: queries where we have impressions but no matching page, gaps I saw in the ranking pages, and the long tail in your exports. It is not a list of every unseen query.
- **Absence from an export is weak evidence.** The commercial-keyword export only contains queries with words like best, pricing and alternative. A page missing from it may simply rank for other kinds of queries.

## 2. The five findings that matter across all 25 pages

1. **On-page depth is not our gap.** Our 25 target pages have a median of about 2,600 words and eight are over 4,000. Most readable competitors are 1,000 to 3,000 words. Only a few are longer (Lever about 5,500, Zapier about 5,000, Pin 3,000 to 6,500, HeroHunt about 9,000). Almost all of ours open with a direct answer.
2. **We cite nothing and show nothing.** All 109 posts have zero external links. 22 of the 25 target pages have zero images or screenshots (only `best-applicant-tracking-systems` and `ashby-alternatives` have three each). The competitors that stand out do the opposite:
   - Pin: dozens of citations plus its own outreach data.
   - TestGorilla: its own survey of 1,428 talent professionals.
   - Toolradar: a price dataset published as a CSV.
   - HeroHunt: price history for 2023 to 2026.
   - Geekflare and AIHR: SHRM and Appcast sources.
   - Deel: about 13 third-party links and five expert quotes.
3. **Open lanes nobody occupies.** No page I read has an interactive cost calculator (ATS pricing and cost per hire have only static formulas). No page measured "easy to use". The three most-quoted LinkedIn Recruiter prices disagree with each other. Tools like these are also what earns links.
4. **A third of these SERPs are weak or stale, and we still do not rank.** The weakest readable pages: Workable ATS pricing (2023), Workable "best ATS" (2023), Workable AI ATS (2023), SHRM cost per hire (2022), Paraform iCIMS and Ashby pricing (2024), Money.com best recruiting software (updated Apr 2025), HiBob startups (Nov 2025), Alex Lever integrations (Dec 2025), HubSpot AI tools ("in 2024" in the text), hireEZ LinkedIn alternatives (Jul 2025). If freshness and depth alone won, we would be on page 1 for several of these. We are not, so the limiting factor is almost certainly **links and domain age**, as the earlier analysis concluded.
5. **Four queries are the wrong fight.** `what is an applicant tracking system` (SAP, Oracle, TechTarget, Wikipedia), raw `ai interview tools` (candidate interview-prep intent), raw `greenhouse pricing` (physical greenhouses), and raw `juicebox alternatives` (other products called Juicebox). See the per-page sections for the fix.

## 3. Problems found in our own content

| Issue | Evidence | Why it matters |
|---|---|---|
| **8 posts are dated in the future** | `datePublished` is later than today (22 Dec) for `ai-interview-tools` (25 Dec), `chatgpt-prompts-for-recruiters` (25 Dec), `cost-per-hire` (24 Dec), `employee-referral-program` (24 Dec), `job-description-templates` (23 Dec), `recruitment-crm` (26 Dec), `time-to-hire` (23 Dec), `when-to-hire-your-first-recruiter` (26 Dec) | The blog template emits these in Article JSON-LD. Four of them are already getting impressions, so they are live. A future publish date is a freshness and trust red flag. |
| **Titles use "2027" while posts are dated 2026** | e.g. `ats-pricing` title says 2027; `ashby-alternatives` and `best-ai-applicant-tracking-system` say 2026 | Inconsistent. Recruiterflow also uses "2027" and is fine, so this is low risk, but pick one rule. |
| **Possible cannibalization** | `best-ats-for-small-business` (new, 4,204 words) has no impressions in the commercial export, while about 430 impressions for "best ats for small business/companies/smbs" are landing at positions 36 to 81, most likely on `best-applicant-tracking-systems` | Two pages competing for one intent. Check in Search Console which URL Google shows. |
| **47 of 109 posts appear in none of the four exports** | e.g. `free-ats`, `lever-alternatives`, `workable-alternatives`, `ashby-vs-lever`, `ats-hidden-costs`, `boolean-search-for-recruiters` | May be filter effects (see section 1) or may be unindexed. Run URL Inspection on a sample. |
| **No disclosure that we rank ourselves** | Every competitor list ranks its own product first. We do too | A visible "we make Zliptal" note is rare (GoPerfect does it; Rippling has an editorial policy). It is a trust differentiator, and `ats-pricing` already does some of it. |

## 4. Priority order for the 25 pages

Winnability is my judgment from the SERP I could read plus your current position. "Impr." is impressions over the window in the commercial-keyword export unless stated.

| # | Page | Target query | Impr. / avg position | Winnability | First move |
|---|---|---|---|---|---|
| 13 | icims-pricing | icims pricing | 25 / 14.6 | **High** | Add sourced Vendr/SpendHound figures, link to iCIMS's own agreement |
| 23 | easiest-ats-to-use | easiest ats to use | 32 / 7.1 (question set) | **High** | Run a timed setup test across tools; publish the data |
| 11 | cost-per-hire | average cost per hire | 41 / 44 | **High** | Lead with a sourced average; add a calculator |
| 4 | recruiting-software | best recruiting software | 676 / 19 (query: 154 at 8.5) | **High** | Find out why 154 impressions at 8.5 gave 0 clicks; add a "types" section |
| 24 | tools-that-integrate-with-greenhouse | greenhouse integrations | 40 / 10 (question set) | **High** (long tail) | Add BigQuery/BI/Jira sections and the Harvest v3 migration |
| 19 | tools-that-integrate-with-lever | lever integrations | 35 / 20 | **Med-High** | Add sync-direction column and an iPaaS (Zapier/Workato) section |
| 14 | ashby-pricing | ashby pricing | 25 / 17 | **Med-High** | Add Plus/Enterprise ranges, add-on prices, dated screenshot |
| 9 | best-ats-for-startups | best ats for startups | 52 / 33 | **Med-High** | Dated price table, more tools, rollout plan |
| 5 | tools-that-integrate-with-sap-successfactors | sourcing tools sap integration | 166 / 13 | **Med-High** | Link primary SAP partner pages; mind the audience mismatch |
| 10 | metaview-alternatives | metaview alternatives | 43 / 57 | **Med-High** | Add Metaview's per-agent prices and a dated price table |
| 16 | greenhouse-pricing | greenhouse ats pricing | 21 / 24 | Medium | Add Vendr median/range and a negotiation section |
| 15 | workable-pricing | workable pricing | 24 / 39.5 | Medium | Add the full headcount-band table |
| 6 | best-candidate-sourcing-tools | best candidate sourcing tools | 140 / 48 | Medium | More tools, a price and free-plan column |
| 7 | best-ai-applicant-tracking-system | ai applicant tracking software | 74 / 79 | Medium | Citations, expert quotes, compliance section |
| 8 | ashby-alternatives | ashby alternatives | 68 / 56 | Medium | Add a price benchmark dataset |
| 12 | icims-alternatives | icims alternatives | 13 / 61 | Medium | More alternatives; "when not to switch" framing |
| 17 | juicebox-alternatives | juicebox alternatives | 22 / 51 | Medium | Name "Juicebox PeopleGPT" in the title; add credit/plan detail |
| 20 | how-to-find-passive-candidates | tools to find passive candidates | 13 / 82 | Medium | Add a tools-and-prices section to match roundup intent |
| 21 | linkedin-recruiter-alternatives | linkedin recruiter alternatives | 11 / 79 | Medium | Primary-sourced, dated LinkedIn price |
| 25 | ai-interview-tools | ai interview notetaker for recruiters | 20 / 32 | Medium | Retitle for employer intent; add price table and consent-law detail |
| 1 | ats-pricing | ats pricing / ats cost | **611 / 66** | Medium | Retitle for "cost"; add size bands and a calculator |
| 3 | best-applicant-tracking-systems | best applicant tracking systems | **607 / 54** | Low (head term) | Trim sprawl; add expert quotes and screenshots |
| 2 | best-ats-for-small-business | best ats for small business | none in export | Medium | Resolve cannibalization first; confirm it is indexed |
| 18 | best-ai-recruiting-tools | best ai recruiting tools | 31 / 76 | Low-Med | Add a maturity model and a price/free-plan column |
| 22 | what-is-an-applicant-tracking-system | what is an applicant tracking system | 13 / 61 | **Low** (head) | Split into winnable sub-queries instead |

The biggest volumes are `ats-pricing` (611) and `best-applicant-tracking-systems` (607), but they are also the furthest from page 1. The quickest wins are the middle of the table: pages already at positions 7 to 20 where the ranking pages are stale or thin.

## 5. Per-page reports

Each report: the query and our Search Console data, what our page is, what ranks, what they have that we lack, what we have that they lack, why we are not on page 1, and what to do.

---

### 1. `ats-pricing`, query "ats pricing" / "ats cost"

- **Search Console:** page 611 impressions at position 66. Query cluster: ats cost 110 @ 65, ats tracking cost 84 @ 69, applicant tracking system pricing 79 @ 74, ats pricing 78 @ 59, applicant tracking system cost 59 @ 77, ats tracking price 51 @ 69, applicant tracking software pricing 51 @ 77, ats pricing comparison 19 @ 31, ats price 4 @ 15. Also ats pricing india 7 @ 89.
- **Our page:** about 4,100 words, 15 H2s, 4 tables, 8 FAQs, 12 tools priced at 3, 10 and 25 logins, five pricing models, no images, no external links. Opens with a $15 to $500 range.
- **Who ranks:** G2 pricing, Capterra, Workable (updated Jul 2023, about 1,200 words, no table, no competitor data), Toggl (my fetch returned its blog index, so unverified), Geekflare (Oct 2026, about 2,000 words, 12-row table, size bands, ROI example, cites Appcast and SHRM), Recruiterflow (Sep 2026, about 1,400 words, 6 products), SelectSoftware (Jan 2026, about 1,500 words, 8 vendors, ROI spreadsheet), SHRM white paper.
- **They have, we lack:** price bands by company size as a named section (Geekflare, SelectSoftware); external sources; a worked ROI example (Geekflare).
- **We have, they lack:** far more vendors, a three-point seat comparison, a stated checking date for every price, hidden-cost and contract guidance.
- **Why not page 1:** the page is better than most of the readable results. The head terms ("ats cost", "ats pricing") are owned by G2, Capterra and large vendors. Our title is "ATS pricing in 2027: what 12 applicant tracking systems cost, and when we checked", so it is never worded as "cost". Google also seems to treat the many variant queries as one topic where we are weak.
- **Do next:**
  1. Retitle and add an H2 that uses "ATS cost" and "applicant tracking system cost" verbatim.
  2. Add an "ATS cost by company size" table (1 to 20, 21 to 100, 100+).
  3. Build an interactive ATS cost calculator. None of the readable pages has one.
  4. Cite Vendr, G2 pricing data and SHRM with links.
  5. Add short UK/Europe and India sections (queries exist at 42, 10 and 89).
  6. Link it from every vendor-pricing post.

---

### 2. `best-ats-for-small-business`, query "best ats for small business"

- **Search Console:** the page has no impressions in the commercial export. The query family has about 430 impressions: best ats for small companies 88 @ 63, best ats for small business 66 @ 43, best applicant tracking system for small business 62 @ 55, best applicant tracking systems for small businesses 61 @ 42, smbs 61 @ 81, best ats systems for small business 48 @ 44, small companies 33 @ 36. I cannot see which URL Google used.
- **Our page:** published 20 Dec, about 4,200 words, 10 tools, 5 tables, sorted by company size 1 to 200, 19 internal links, 7 FAQs, no images.
- **Who ranks:** Gusto (blocked), Dover (11 tools, updated Oct 2026, about 2,300 words, price column, many cells say "custom" or "not disclosed", ranks itself first), Rippling (10 tools, updated 3 Dec 2026, about 4,000 words, methodology section, its own survey figure, a customer quote, ranks itself first), US Chamber (blocked), Capterra (blocked), Homebase, HiBob, Spark Hire.
- **They have, we lack:** Rippling's methodology section and own-survey statistic; Rippling's per-tool pros and cons tables.
- **We have, they lack:** fresher prices (read 20 Dec), sizing by headcount, a "fees and contract questions" checklist.
- **Why not page 1:** the page is two days old, so it may not be indexed or ranked yet. It may also be competing with `best-applicant-tracking-systems`, which is the page already picking up these queries.
- **Do next:**
  1. URL Inspection: is it indexed, and which canonical does Google choose?
  2. Decide the split: this page owns "small business"; the 14-best page owns "best ATS" overall and links here with that anchor text.
  3. Add hands-on evidence (screenshots, setup time) so the methodology is stronger than Rippling's desk research.
  4. Add citations.

---

### 3. `best-applicant-tracking-systems`, query "best applicant tracking systems"

- **Search Console:** page 607 impressions at 54. Query best ats 11 @ 46.
- **Our page:** about 4,800 words, 25 H2s, 14 tools, 6 tables, 11 FAQs, 3 images. The H2s mix a roundup with "what is an ATS", cost and how-to-choose sections.
- **Who ranks:** G2 (8 tools, Sep 2025 guide with live scores), Zapier (9 tools, updated Jul 2026, about 5,000 words, a screenshot per tool, four named expert quotes, comparison table with prices), Workable (12 tools, Sep 2023, about 1,600 words, no table, ranks itself first), TechRepublic (blocked), Lever (I fetched its homepage by mistake), Jotform, Capterra, SourceForge, Gartner.
- **They have, we lack:** Zapier's screenshots and named expert quotes; G2's live review scores.
- **We have, they lack:** 14 tools with a size filter and an explainable-AI angle.
- **Why not page 1:** this head term is held by G2, Capterra, Zapier and Workable, which are all high-authority. Our page also sprawls into four other topics that we already have dedicated pages for.
- **Do next:**
  1. Remove or shrink the sections that duplicate `what-is-an-applicant-tracking-system`, `ats-pricing` and `how-to-choose-an-ats`, and link out instead.
  2. Add a screenshot per tool and one named expert or customer quote.
  3. Treat this as a long-term page. Your realistic wins are the small-business and startup variants, which Zapier's page does not target.

---

### 4. `recruiting-software`, query "best recruiting software"

- **Search Console:** page 676 impressions at 19. "best recruiting software" 154 @ 8.5, recruitment software 30 @ 8.1, recruiting software 50 @ 11.7, recruiter software 38 @ 16, internal recruitment software 32 @ 17, software for recruitment process 15 @ 12, types of recruitment software 38 @ 56, types of recruiting software 17 @ 22. **Zero clicks.**
- **Our page:** about 4,400 words, 12 H2s, only 2 tables, 7 FAQs, no images, opens with a decision rule ("depends on which part of hiring is slowing you down").
- **Who ranks:** Rippling (my fetch of the UK URL returned 404), TechRepublic (blocked), PeopleManagingPeople (blocked), Capterra (blocked), Money.com (read: modified Apr 2025, about 3,100 words, 6 picks each with a pricing table and pros/cons, six FAQs, affiliate links, 2022 framing), G2, Software Advice, SelectHub.
- **They have, we lack:** per-product pricing tables (Money.com has five).
- **We have, they lack:** category coverage beyond ATS (sourcing, CRM, AI screening) and size-based picks.
- **Why not page 1 (on the broad term):** this is already our nearest win. The average position hides a spread, and 154 impressions at 8.5 with no click is unusual.
- **Do next:**
  1. In Search Console, look at "best recruiting software" by day and country. If we appear at 3 on some days and at 25 on others, the average is misleading.
  2. Check for an AI Overview or shopping-style block pushing us down on that SERP.
  3. Add a dedicated "types of recruiting software" H2 with a table (the "types" queries total about 55 impressions at positions 22 to 56).
  4. Add a per-product price column.
  5. Test a sharper title and description for click-through.

---

### 5. `tools-that-integrate-with-sap-successfactors`, query "sourcing tools sap integration"

- **Search Console:** page 166 impressions at 13 (50 at 8.2 in the question set). "sourcing tools sap integration" and the hyphenated version 105 combined @ 16, "which recruiting automation tools integrate with sap successfactors?" 35 @ 8.2, sap successfactors to snowflake 7 @ 8.7, plus long persona prompts at 1 to 2.
- **Our page:** about 2,600 words, 12 tools, 2 tables, 5 FAQs, 6 internal links, no external links.
- **Who ranks:** SAP's own pages (extensions directory, SmartRecruiters for SuccessFactors, partner pages for hireEZ, Clinch, LiveHire, RetrainAI and Aquera), all blocked to me, and LinkedIn's SAP integration page (read; it is generic marketing with no SAP-specific text). I found no independent third-party listicle in the results.
- **They have, we lack:** I cannot compare, because the SAP pages were blocked. The one thing the results show is that SAP lists named partners (Phenom, Beamery, LiveHire, Clinch, hireEZ, Emissary, RetrainAI, Aquera, LinkedIn). Check whether our 12 tools cover them.
- **We have, they lack:** an independent comparison and a section on what SAP's SmartRecruiters deal means.
- **Why not page 1:** the SAP and vendor pages are official and authoritative. The position of 8 to 16 is already good.
- **Do next:**
  1. For each tool, link its SAP Store or partner page as a dated primary source and state whether it is SAP-certified, API-based or custom.
  2. Add short pages for the adjacent queries with impressions: SuccessFactors to Snowflake/BigQuery, compliance tools, performance management, talent intelligence.
  3. **Audience check:** these are enterprise buyers, while Zliptal sells to small teams. Several of the long prompts look synthetic. Treat this as cheap authority-building, not a conversion priority.

---

### 6. `best-candidate-sourcing-tools`, query "best candidate sourcing tools"

- **Search Console:** page 140 impressions at 48. best candidate sourcing tools 14 @ 25.5, candidate sourcing software 16 @ 30, candidate sourcing tools 13 @ 84, sourcing tools 12 @ 68, best sourcing tools 9 @ 15, best sourcing platform 5 @ 71.
- **Our page:** about 3,500 words, 16 H2s, 4 tables, 9 FAQs, no images. Grouped by the job each tool does ("search for people", "reach startup-minded candidates", "run outreach", "source it yourself").
- **Who ranks:** Lever (14 tools, 24 Aug 2026, about 5,500 words, table with starting price and free-plan columns, ranks itself first), ZoomInfo (10 tools, 19 Aug 2026, about 3,800 words, "search vs discovery" framing, no table), Gem (7 tools, about 2,000 words, no table, unsourced statistics), Upwork and PeopleManagingPeople (blocked), plus Workable, Recruiterflow (19 tools), TestGorilla, Betterteam.
- **They have, we lack:** Lever's price and free-plan columns; more tools (14 and 19 vs our list).
- **We have, they lack:** the grouping by job, which none of them uses.
- **Why not page 1:** the pages above are vendor-owned with larger domains. Gem is the weakest and is still ahead of us, which points to authority again.
- **Do next:**
  1. Add a comparison table with starting price, free plan and ATS sync.
  2. Widen to about 12 to 14 named tools.
  3. Use "software" and "tools" both in headings, since "candidate sourcing software" is the bigger variant at position 30.
  4. Add one first-party test (for example, search the same role in three tools and report results).

---

### 7. `best-ai-applicant-tracking-system`, query "ai applicant tracking software"

- **Search Console:** page 74 impressions at 79. ai applicant tracking software 72 @ 80, ats with ai candidate matching pricing 3 @ 75, best applicant tracking systems with ai matching 2 @ 30.
- **Our page:** about 3,100 words, 12 H2s, 3 tables, 7 FAQs, no images. Classifies AI ATS by what it outputs (score, category, criteria check, agent).
- **Who ranks:** Workable (Jul 2023, about 1,470 words, one product, no table), Deel (Aug 2026, about 5,000 words, 13 third-party links, five expert quotes, screenshots), HR Cloud glossary (Apr 2026, about 1,100 words, EEOC and NYC Local Law 144 section), Capterra (blocked), PeopleManagingPeople (blocked), SHRM, G2.
- **They have, we lack:** Deel's citations and expert quotes; HR Cloud's compliance section.
- **We have, they lack:** multi-vendor coverage with a clear taxonomy. The three readable pages are all single-vendor.
- **Why not page 1:** position 79 on a SERP where the readable competitors are weak says this is mostly authority.
- **Do next:**
  1. Add a short compliance section (NYC Local Law 144, EEOC) and link to `ai-hiring-laws` and `ai-hiring-bias-audit`.
  2. Cite sources and add two expert or customer quotes.
  3. Add screenshots of what each tool's AI outputs.

---

### 8. `ashby-alternatives`, query "ashby alternatives"

- **Search Console:** page 68 impressions at 56. Query 62 @ 60.
- **Our page:** about 4,100 words, 9 alternatives, 5 tables, 3 images, includes a cost table at 10, 25 and 50 employees and "when to stay on Ashby".
- **Who ranks:** Lever (about 600 words, pure self-promotion), Compono (7 tools, Sep 2026, about 1,400 words, 8 outbound citations), Noon (almost empty in my fetch), Toolradar (updated 20 Dec 2026, 6 tools, price table, dataset, "Ashby ranks #8 of 10 on entry price"), Capterra (blocked), plus about 20 directory pages (Capterra country sites, G2, AlternativeTo, CB Insights, Gartner, Product Hunt).
- **They have, we lack:** Toolradar's price-rank dataset.
- **We have, they lack:** nearly everything else. Ours is the deepest page.
- **Why not page 1:** thin pages rank here, so the SERP is decided by domain strength, not content.
- **Do next:**
  1. Add a short "Ashby by the numbers" table (entry price vs the median of alternatives), dated.
  2. Link Ashby's own pricing page and add third-party review sources.
  3. Link from `ashby-pricing`, `ashby-vs-lever`, `ashby-vs-workable` and `binary-vs-ashby`.
  4. This page needs links more than edits.

---

### 9. `best-ats-for-startups`, query "best ats for startups"

- **Search Console:** page 52 impressions at 33. Query 72 @ 40, best ats for start ups 11 @ 47, what's the best ats for startups 3 @ 68.
- **Our page:** about 2,600 words, 8 H2s, 3 tables, 6 FAQs, no images. Organised by stage.
- **Who ranks:** JazzHR (12 tools, 24 Aug 2026, about 2,900 words, 12-row table), Dover (6 tools, updated 29 Aug 2026, about 2,100 words, pitches its own marketplace), Paraform (about 8 tools, 20 Oct 2026, four tables, 90-day rollout, cites SHRM, Harvard and NYC), Arc (13 tools, Oct 2026, about 3,000 words, grades AI and skills support), HiBob (Nov 2025, weakest).
- **They have, we lack:** more tools (12 to 13), a rollout plan (Paraform), citations.
- **We have, they lack:** nothing unique on this page. It is the shortest of the group.
- **Why not page 1:** we are at 33, close to page 3 to 4. The pages ahead are vendor-owned, mostly with more tools and more references.
- **Do next:**
  1. Add a dated price table. The readable pages disagree: Ashby is $400 on Arc and Dover and $300 on HiBob, and JazzHR's own price differs from HiBob's. A verified table is a real opening.
  2. Add a 90-day rollout and a "what to ask in a demo" list.
  3. Add six more tools and source each price.

---

### 10. `metaview-alternatives`, query "metaview alternatives"

- **Search Console:** page 43 impressions at 57. Query 39 @ 56, metaview alternative 4 @ 68.
- **Our page:** about 2,600 words, 9 tools by type, 4 tables, 7 FAQs, no images. Opens "In short: BrightHire is the closest match…".
- **Who ranks:** a directory-heavy SERP: G2, AlternativeTo, SaaSHub, Toolradar, CB Insights, PeerPush, topai.tools, noon.ai. Readable: Lemon.io (Oct 2026, about 1,000 words, 5 tools, table with traffic and review scores, ranks its own marketplace first), Noon (very thin, but shows Metaview's per-agent prices: $60 notes, $100 sourcing, $150 application review), Toolradar (Nov 2026, 9 tools, "Metaview ranks #36 of 38 on entry price"), SaaSHub (thin, sponsored listing at #3). Noota returned 404.
- **They have, we lack:** Metaview's own tier prices.
- **We have, they lack:** the "which part of Metaview are you replacing" framing, the only structured answer.
- **Why not page 1:** low content bar, so authority again. This is one of the most beatable SERPs.
- **Do next:**
  1. Add a dated Metaview price table (check metaview.ai/pricing before publishing).
  2. Add a "price per user vs per agent" worked example.
  3. Link the pricing page as a source.

---

### 11. `cost-per-hire`, query "average cost per hire"

- **Search Console:** page 41 impressions at 44. average cost per hire 16 @ 23, cost per hire benchmark 13 @ 74, cost per hire calculator 2 @ 10, cost per hire 2 @ 43, average cost per hire by industry 1 @ 95.
- **Our page:** about 1,750 words, 10 H2s, 3 tables, 5 FAQs, no images. Opens with the definition, not the number. The post is dated 24 Dec, which is in the future.
- **Who ranks:** SHRM (Apr 2022, about 850 words, "nearly $4,700"), G2 (Nov 2024, about 1,500 words, secondhand citations), AIHR (about 1,800 words, SHRM percentile table, undated), iCIMS glossary (about 1,300 words, nine-industry executive vs non-executive table, undated), TestGorilla (updated 27 Jul 2026, "$5,475 in 2025" and executive "$35,879", median vs average framing), also Toggl, Built In, Paychex, Zippia (median $1,633), PwC.
- **They have, we lack:** an average figure with a source in the first 100 words (SHRM, iCIMS and TestGorilla do); AIHR's SHRM percentile table (25th $500, median $1,633, 75th $4,669); iCIMS's industry table.
- **We have, they lack:** the "median beats average" framing in the title (TestGorilla is the only other page doing it), a spreadsheet method, and a worked startup example.
- **Why not page 1:** the SERP is weak and stale, and no page has a calculator. We are at 44 because the page is short, has no sourced benchmark up top, and is new.
- **Do next:**
  1. Put the current average and median, with source and year, in the first paragraph. I could not confirm the 2025 SHRM report directly. TestGorilla cites it, so verify it before use.
  2. Add the percentile table and an industry and executive split.
  3. Build an interactive cost-per-hire calculator. This is the best linkable asset in the whole report because nobody has it.
  4. Fix the future date (24 Dec).

---

### 12. `icims-alternatives`, query "icims alternatives"

- **Search Console:** page 13 impressions at 61. Query 24 @ 73.
- **Our page:** about 3,000 words, 8 alternatives, 3 tables, 5 FAQs, no images. Includes a contract length and implementation time table.
- **Who ranks:** Lever (12 tools, 24 Aug 2026, about 5,500 words), Zoho (single-vendor pitch, no list), 100Hires (updated 2 Dec 2026, about 2,300 words, sourced cost table, "go down vs go sideways", "100Hires is the wrong choice if"), iSmartRecruit (undated), PitchNHire (Nov 2026, 6 tools), plus Capterra, G2, Gartner, Software Advice, SourceForge, Slashdot.
- **They have, we lack:** 100Hires's migration-cost section and its honest "wrong choice if" block.
- **We have, they lack:** the contract and implementation comparison, which is genuinely different.
- **Why not page 1:** SERP crowded with directories and Lever; we are at 61.
- **Do next:** add a sourced "what an enterprise ATS migration costs" section, cite the iCIMS terms you already use, and link from `icims-pricing`, which ranks better and can pass authority.

---

### 13. `icims-pricing`, query "icims pricing"

- **Search Console:** page 25 impressions at 14.6 (our best-ranked pricing page). Query 15 @ 17, icims cost 2 @ 14.5, icims recruit pricing 2 @ 6, icims ats pricing 3 @ 12.7.
- **Our page:** about 2,000 words, 13 H2s, 4 tables, 6 FAQs, a three-year cost worksheet, "verified vs reported" labelling.
- **Who ranks:** Pin (updated 5 Dec 2026, about 6,000 words, Vendr average $20,781, implementation $15,000 to $25,000, three-year total $60,000 to $100,000), Yardstick (figures as of 30 Nov 2026, built on iCIMS's own subscription agreement, notice periods and late-fee terms), Paraform (2024 content under a 2025 title, about 600 words, unsourced bands), SpendHound (updated 3 Dec 2026, SMB $11,111, enterprise $431,610, from its own 160 contracts), PeopleManagingPeople (blocked), also G2, Vendr, TrustRadius, Vertice.
- **They have, we lack:** named sources for every dollar figure, the implementation-fee range, the contract clauses.
- **We have, they lack:** the worksheet and a cleaner verified/reported split.
- **Why not page 1:** we are 5 to 10 positions away. The figures vary widely between sources (Vendr median $9,771 vs Pin $20,781), so a challenger that cites sources and dates wins.
- **Do next:**
  1. Source and date every figure, with links to Vendr, SpendHound and the iCIMS agreement.
  2. Add an implementation-fee range and a notice-period note.
  3. Add a short "why estimates differ" section.
  4. This is the page most likely to reach page 1 first.

---

### 14. `ashby-pricing`, query "ashby pricing"

- **Search Console:** page 25 impressions at 17. Query 14 @ 22, how much does ashby cost 5 @ 5.6, ashby pricing comparison with similar ats solutions 5 @ 7.6, ashby ats pricing 1 @ 25.
- **Our page:** about 1,800 words, 13 H2s, only 1 table, 6 FAQs, no images. States Foundations at $300 to $900 a month by headcount.
- **Who ranks:** Ashby's own pricing page (shows $400 a month for 11 to 25 employees, 10% off annual, SSO $100 a month, Plus and Enterprise "get in touch"), Orb (updated 21 Dec 2026, annotated screenshot, 1,500 AI credits a month), Pin (4,500 words, Vendr range of $30,000 to $70,000 for 100 to 300 employees), Paraform (2024 estimates, no real prices), Yardstick (checked 8 Nov 2026, all five Foundations bands: $300, $400, $500, $700, $900), Capterra, G2, TrustRadius, Vendr, SpendHound.
- **They have, we lack:** Plus and Enterprise ranges, the extra charges (SMS $90 per 1,000 beyond 1,000 a month, SSO $100), an annotated screenshot.
- **We have, they lack:** nothing unique, but our bands match Yardstick's.
- **Why not page 1:** two stronger sourced pages (Pin, Orb) plus the official page. We are one table and a short page.
- **Do next:**
  1. I could only verify the $400 (11 to 25) figure on Ashby's own page. The other bands rest on Yardstick. Re-check the selector before leaning on them.
  2. Add a dated screenshot of the pricing page.
  3. Add Plus and Enterprise ranges with the Vendr source, and the add-on prices.
  4. Add a second table (add-ons).

---

### 15. `workable-pricing`, query "workable pricing"

- **Search Console:** page 24 impressions at 39.5 (and 12 at 9.3 in the question set, for odd queries like "where to buy workable coast"). Query 21 @ 41, workable cost 1 @ 5.
- **Our page:** about 1,700 words, 12 H2s, 3 tables, 5 FAQs, no images. Covers Standard $299, Premier $599, Enterprise $719, add-ons, AI credits and worked bills.
- **Who ranks:** Workable's own page ($299, $599, $719 for 1 to 20 employees; add-ons Texting $89, Video $109, Assessments $59, Performance $39 a month; AI credits 3,000 free, then $0.095 to $0.12 each), Toggl (my fetch returned a category page, unverified), Pin (about 6,000 words, Dec 2026), HeroHunt (16 Oct 2026, about 9,000 words, nine-band price table, 2023 to 2026 price history), PeopleManagingPeople (blocked), Capterra, G2, Vendr.
- **They have, we lack:** HeroHunt's full band table (21 to 50: $419 annual or $500 monthly; 51 to 100: $669 or $800; 801 to 1,000: $2,799 or $3,360) and the monthly vs annual contrast ($299 vs about $360).
- **We have, they lack:** worked bill examples (check HeroHunt, which also has scenarios).
- **Why not page 1:** HeroHunt and Pin are longer and more cited, and Workable's own page leads.
- **Do next:** add the full headcount-band table with monthly and annual columns, a price-history note, and sources. HeroHunt's band figures are its own reading of the pricing page, so re-verify them.

---

### 16. `greenhouse-pricing`, query "greenhouse ats pricing"

- **Search Console:** page 21 impressions at 24. "greenhouse pricing" 17 @ 24, greenhouse software pricing 1 @ 71.
- **Important:** the plain query "greenhouse pricing" returns physical greenhouse cost pages (Bob Vila, HomeGuide, Angi). Our impressions at 24 are on that mixed SERP. Keep "ATS" or "recruiting software" in the title.
- **Our page:** about 1,800 words, 12 H2s, 3 tables, 6 FAQs, no images. "Verified vs unverified", a 30-person worked example, "what teams report paying".
- **Who ranks (ATS-specific search):** Capterra, G2, Toggl (404), Workstream (11 Dec 2026, sales pitch, Vendr median $26,553), 100Hires (updated 18 Nov 2026, refuses to quote Vendr), Pin (updated 5 Dec 2026, Vendr $26,553 median from 891 purchases, range $10,234 to $73,200, negotiation section, Reddit threads), PeopleManagingPeople (blocked), Paraform, HeroHunt, Yardstick.
- **They have, we lack:** Vendr median and range with a count, an escalator example (e.g. $15,000 at 7%), a negotiation section.
- **We have, they lack:** an explicit verified vs unverified labelling.
- **Why not page 1:** Pin leads with the numbers in the first paragraph.
- **Do next:** put a sourced median and range in the first 100 words, add a negotiation H2, add a renewal-escalator example, and link Vendr.

---

### 17. `juicebox-alternatives`, query "juicebox alternatives"

- **Search Console:** page 22 impressions at 51. Query 17 @ 50, juicebox alternative 5 @ 53, juicebox alternative for ats 1 @ 8, juicebox pricing 2 @ 46.
- **SERP note:** the raw query returns other products called Juicebox (an image gallery, a web3 tool, EV charging software). Add "Juicebox PeopleGPT" or "Juicebox AI" to the title.
- **Our page:** about 3,200 words, 8 alternatives, 4 tables, 6 FAQs, no images. Includes a one-seat vs three-seat cost table.
- **Who ranks (recruiting-specific search):** Lemon.io (5 tools, Oct 2026, about 1,000 words, ranks its marketplace first), Metaview (11 tools, 29 Jul 2026, about 2,200 words, G2 score and quote per entry), Pin (6 tools, updated 17 Dec 2026, about 3,000+ words, five-seat cost table, Reddit reviews), TestGorilla (Oct 2026, original survey of 1,428 talent professionals), GoPerfect (10 tools, undated, discloses it is one of the ten).
- **They have, we lack:** Pin's credit-metering explanation for Juicebox; Metaview's per-tool G2 score and quote; TestGorilla's survey.
- **We have, they lack:** a clean "when to stay on Juicebox" section.
- **Why not page 1:** a crowded SERP and several vendor pages with their own data.
- **Do next:** rename the H1 around "Juicebox (PeopleGPT)", add a Juicebox plan and credit table with a dated capture, add the G2 score per tool, and add a disclosure that we are one of the options.

---

### 18. `best-ai-recruiting-tools`, query "best ai recruiting tools"

- **Search Console:** page 31 impressions at 76. ai recruiting tool 7 @ 76, ai recruiting tools compared 6 @ 74, recruiting ai tools 4 @ 69, ai tools for recruiting 2 @ 69, best ai for recruiting 2 @ 75.
- **Our page:** about 3,800 words, 13 H2s, 4 tables, 6 FAQs, 19 internal links, no images. Grouped by five jobs.
- **Who ranks:** Lever (16 tools, 3 Sep 2026, about 5,000 words, table with price and free plan), Zapier (10 tools, updated Mar 2026, expert quotes, screenshots), HubSpot (12 tools, "Updated 09/22/26" but the text still says "in 2024", no table), TechTarget (9 vendors, Apr 2026, maturity model from assistive to autonomous), Upwork (blocked), Built In, G2, Capterra, ClickUp.
- **They have, we lack:** TechTarget's maturity model ("many vendors claim agents but deliver copilots"); Lever's price and free-plan table; screenshots and quotes (Zapier).
- **We have, they lack:** the five-jobs grouping and a legal section.
- **Why not page 1:** a high-authority head term. Our grouping is good but not linked to by anyone.
- **Do next:** add the assistive-to-autonomous distinction with an example per level, add a price and free-plan column, and add screenshots.

---

### 19. `tools-that-integrate-with-lever`, query "lever integrations"

- **Search Console:** page 35 impressions at 20. hr software lever integration 22 @ 19, best ai tools that integrate with lever 10 @ 25, ai sourcing tool ashby integration 3 @ 20, does lever integrate with other hr systems 2 @ 9.5.
- **Our page:** about 2,100 words, 9 tools, 2 tables, only 3 FAQs (the fewest of the 25), no images.
- **Who ranks:** Lever Marketplace (68 provider cards, official), Alex (Dec 2025, about 1,800 words, the only table with a **sync direction** column), CareerPuck (Apr 2026, about 1,200 words), Juicebox (updated Aug 2026, 9 tools, about 1,600 words), Workato (connector page), plus Celigo, Tray, Make, Apideck, Nango, StackShare.
- **They have, we lack:** Alex's one-way vs two-way sync column; the integration-platform route. Half the SERP is iPaaS pages.
- **We have, they lack:** no unique angle yet.
- **Why not page 1:** position 20 against vendor pages that are stale, which is a good sign.
- **Do next:** add the sync-direction column, an H2 on "connect Lever without a native integration" (Zapier, Workato, Make, Apideck, Lever's API), expand the FAQ to 6 to 8 questions, and cite Lever's help centre.

---

### 20. `how-to-find-passive-candidates`, query "tools to find passive candidates"

- **Search Console:** page 13 impressions at 82. Query "tools to find passive candidates" 13 @ 82, how to reach passive developers 1 @ 27, passive candidate sourcing software 2 @ 52.
- **Our page:** about 2,400 words, 10 H2s, 2 tables, 8 FAQs. A how-to without LinkedIn (GitHub, communities, open source).
- **Intent split:** "tools to find passive candidates" is a roundup query. "How to find passive candidates" is a how-to query.
- **Who ranks:** Workable (Sep 2023, about 2,100 words, 2016-era advice), Pin (10 tools, about 4,000 words, original outreach data), TestGorilla (updated Aug 2026, about 2,600 words, Boolean and X-ray strings), Juicebox (5 tools, about 1,600 words, no pricing), Recruitee (Nov 2025, about 2,500 words, call script).
- **They have, we lack:** Pin's roundup with a price table; TestGorilla's example search strings.
- **We have, they lack:** the GitHub, communities and open-source angle, which none of the five covers.
- **Why not page 1:** our page does not answer a "tools" query, so Google ranks it low for it.
- **Do next:** add a "tools" H2 with a table (price, data source, contact data), link `boolean-search-for-recruiters` for the strings, and keep the open-source angle as the unique value.

---

### 21. `linkedin-recruiter-alternatives`, query "linkedin recruiter alternatives"

- **Search Console:** page 11 impressions at 79. cheaper alternative to linkedin recruiter 10 @ 79, linkedin recruiter alternative 1 @ 75.
- **Our page:** about 2,800 words, 10 H2s, 4 tables, 5 FAQs, no images. Opens with LinkedIn Recruiter's cost.
- **Who ranks:** Lever (14 tools, 14 Aug 2026, buyer-reported price $8,999 to $12,960 a seat), Capterra, Built In (Oct 2026, mostly job boards, mismatched), hireEZ (Jul 2025, title says 7 but lists 8, repeated numbering), Recruiterflow (May 2026, 9 tools, worked cost example, price $10,800 to $12,960), Findem (14 tools, Aug 2026, three tables, no LinkedIn price), plus Metaview, Juicebox, Paraform, daily.dev, Kaspr, Recruitly.
- **They have, we lack:** Recruiterflow's firm-level cost example ($56,400 vs $64,800 for five recruiters); Findem's Lite plan limits.
- **We have, they lack:** a per-seat annual cost comparison, a "what you lose" section.
- **Why not page 1:** about 25 competing pages; most are vendor pages with big domains.
- **Do next:** the LinkedIn Recruiter price differs on every page ($8,999, $10,800, "quote-based"). Find the primary source, date it, and state the Lite plan limits. That is a real differentiator.

---

### 22. `what-is-an-applicant-tracking-system`, query "what is an applicant tracking system"

- **Search Console:** page 13 impressions at 61 (5 at 80 in commercial). Query 5 @ 45, what is applicant tracking system 1 to 2 @ 76 to 87, how applicant tracking systems work 1 @ 90.
- **Our page:** about 2,700 words, 14 H2s, 4 tables, 7 FAQs. A plain-English guide; already contains "Does an ATS automatically reject resumes?".
- **Who ranks:** SAP and Oracle (blocked), TechTarget (Jun 2025, about 2,500 words, a 12-tip section on beating ATS filters), Wikipedia (thin, flagged for citations), Workable glossary (about 620 words, FAQ markup).
- **Why not page 1:** the head term is held by large, trusted domains. A two-month-old vendor site is unlikely to outrank them soon.
- **Do next:** do not chase the head term. Split out the winnable queries as standalone pages: "does an ATS reject resumes" (a tested, example-driven answer), "how does an ATS work" (a worked walkthrough with screenshots), "ATS vs CRM vs HRIS". Link them to this page.

---

### 23. `easiest-ats-to-use`, query "easiest ats to use"

- **Search Console:** page 32 impressions at 7.1 in the question set (5 at 12 in commercial). what's the easiest ats to use 18 @ 4.4, which ats is easiest to use 8 @ 9.3, easiest to implement 3 @ 6.7, easiest to navigate 3 @ 9.7.
- **Our page:** about 2,500 words, 9 H2s, 3 tables, 5 FAQs, no images. Opens with a short answer, includes "Steps from sign-up to a live job in Zliptal".
- **Who ranks:** Workable (two pages, Aug and Sep 2026, about 1,480 words each, table and a week-by-week timeline), PitchNHire (updated 7 Dec 2026, unexplained star scores), ClickUp (Oct 2024, "easy" never defined), G2 category (blocked), Capterra, Zoho.
- **They have, we lack:** nothing of substance. No page measures ease.
- **We have, they lack:** a step count for our own product.
- **Why not top 3:** we are already on page 1. Nobody has data, so this is the best place to build a defensible first.
- **Do next:** time sign-up to first live job for 5 to 8 tools on the same day (screen-record it), publish the steps, minutes and clicks with dates, and add screenshots. Also add a plain "how we measured easy" box.

---

### 24. `tools-that-integrate-with-greenhouse`, query "greenhouse integrations"

- **Search Console:** page 40 impressions at 10 (question set) and 15 at 15 (commercial). Questions: pre-employment assessment platforms that integrate with greenhouse 10 @ 5.7, sync greenhouse and workday into bigquery 7 @ 3.4, greenhouse with BI tools 5 @ 9.6, with linkedin recruiter 5 @ 12.4, with jira/servicenow/tableau 4 @ 12.3, with slack or zoom 2 @ 11.
- **Our page:** about 2,400 words, 14 H2s, 3 tables, 8 FAQs, no images. Strong category structure and a "build your own" section.
- **Who ranks:** Greenhouse's integration directory (463 listed), ZoomInfo (404 in my fetch), Juicebox (11 tools, updated Aug 2026), Pin (12 tools, updated 20 Dec 2026, about 5,000 words, audit of the Harvest v1/v2 removal on 31 Aug 2026), Greenhouse's help-centre guide, Zapier, Celigo, Workato, Apideck.
- **They have, we lack:** the Harvest API migration angle (Pin only); more detailed analytics integration.
- **We have, they lack:** the most complete category walkthrough and the "build your own" section.
- **Why not page 1:** the page is doing well, with the question-form queries at 3 to 10.
- **Do next:** add H2s for the demand you already see: Greenhouse to BigQuery/Snowflake/Power BI via the Harvest API, Jira and ServiceNow, and the Harvest v3 and OAuth migration. Cite Greenhouse's developer docs.

---

### 25. `ai-interview-tools`, query "ai interview notetaker for recruiters"

- **Search Console:** page 20 impressions at 32. ai interview tools 2 @ 22, ai interview tool 2 @ 22, ai tools for interview 2 @ 20, ai interview note-taking software 2 @ 46, best ai interview notetaker for executive search firms 2 @ 10, interview summary software 4 @ 87.
- **Intent mismatch:** the raw query "ai interview tools" returns mostly **candidate interview-prep** pages (Randstad, Yale, Harvard, The Muse, ClickUp, Final Round AI). The employer-side queries are the notetaker ones.
- **Our page:** about 2,600 words, 12 H2s, 2 tables, 6 FAQs, no images, a legal section, "when should you not bother". The post is dated 25 Dec, which is in the future.
- **Who ranks (employer-side search):** Dover (updated 11 Dec 2026, 10 tools with prices, a consent section), Pin (10 tools, about 6,500 words, a consent section and a stat that 45.5% of interview-stage candidates are in all-party-consent states), Greenhouse (8 tools, Oct 2026, a consent-law list covering the EU AI Act, Illinois, NYC Local Law 144, Colorado), Metaview (8 tools, May 2026, mostly general meeting apps), Fireflies, Noota, G2.
- **They have, we lack:** a price table, an ATS-integration column, state-by-state consent detail.
- **We have, they lack:** the three-type taxonomy (notetakers, async video, AI interviewers) and honest "when to skip".
- **Why not page 1:** the title targets a SERP that is mostly candidate-side.
- **Do next:** retitle toward "AI interview notetakers and interviewers for recruiters", add a price and ATS-sync table and a consent-by-state table, and fix the future date.

---

## 6. Questions and topics we are missing

The queries below have impressions in your exports but no good page behind them, or are gaps I saw in the ranking pages.

| Topic | Evidence | What to build |
|---|---|---|
| **Recruitment screening and intelligent applicant screening software** | "recruitment screening software" 36 @ 34, "intelligent applicant screening software" 14 @ 16, "hr screening software" 3 @ 16, "application screening software" 2 @ 29 | A dedicated page. `ai-resume-screening` exists but has no impressions in the export. |
| **Recruiting database / internal recruitment software** | "recruiting database software" 17 @ 19, "internal recruitment software" 32 @ 17, "recruitment database software" 3 @ 13 | Link `recruitment-crm` (dated 26 Dec, future) and build a "recruiting database software" page. |
| **ATS by segment** | professional services @ 35, staffing agencies @ 50, executive search @ 11, retail @ 91, engineering firm @ 10, 250 to 1,000 employees @ 10 | Short segment pages. We have engineering, high-volume and remote variants but none for agencies or retail. |
| **ATS cost by country** | UK @ 42, Europe @ 10, India @ 89 | Add to `ats-pricing`; a separate page only if volume appears. |
| **Hidden costs** | "which ats has hidden costs?" 5 @ 10.6 | `ats-hidden-costs` exists (21 Dec) with no impressions yet. Link it from `ats-pricing` and each pricing page. |
| **Greenhouse data and analytics** | BigQuery, Power BI/Tableau, Jira/ServiceNow, immigration software, candidate verification, pre-employment tests | Sections on `tools-that-integrate-with-greenhouse`, or a "Greenhouse data and reporting" page. |
| **SAP-adjacent** | Snowflake sync, compliance tools, performance management, talent intelligence, mentoring | Low priority because of the audience mismatch (section 5, item 5). |
| **AI notetaker that syncs with Ashby** | 1 @ 11, plus Ashby AI review tools 8 @ 2.4 | A short "AI tools that integrate with Ashby" check; `tools-that-integrate-with-ashby` exists. |
| **Benchmarks** | "where to access benchmarks for time-to-hire by role and seniority" 4 @ 10, "how do i benchmark my recruiting performance" 3 @ 1 | `time-to-hire` is future-dated (23 Dec). Add a sourced benchmark table. |
| **"What software do recruiters use"** | 10 @ 20 | A short explainer built from `recruiting-software`. |

I deliberately left out the pay-transparency queries (ranking 84 to 94, dominated by state government pages), the German and Dutch queries, and the unrelated brands (atlascapture, micro1, workcloud).

## 7. Suggested order of work

1. **Fix the eight future-dated posts** and standardise the year in titles. It takes minutes.
2. **Search Console checks:** URL Inspection on `best-ats-for-small-business` and a sample of the 47 posts missing from the exports; the day-by-day view for "best recruiting software".
3. **Add primary-source links to the top 10 pages.** Start with `icims-pricing`, `ashby-pricing`, `greenhouse-pricing`, `workable-pricing`, `cost-per-hire` and `ats-pricing`.
4. **Ship the two calculators** (ATS cost and cost per hire) and the **timed ease-of-use test**. They are the only items that differ from every competitor and give other sites something to link to.
5. **Rework three titles and H1s** for query wording: `ats-pricing` ("cost"), `juicebox-alternatives` ("Juicebox PeopleGPT"), `ai-interview-tools` (employer notetaker intent).
6. **Resolve the small-business cannibalization** between the two pages.
7. **Add the missing sections** listed under each page, working from the High and Med-High pages down.
8. **Links and mentions.** This is the largest remaining factor for the pages marked Medium or Low. Review-site listings, the Product Hunt launch and calculator-led outreach are the earlier doc's recommendations and still apply.
9. **Re-check in two to three weeks** with the same exports. The pages most likely to move first are `icims-pricing`, `easiest-ats-to-use`, `cost-per-hire` and `recruiting-software`.

## 8. Competitor pages that could not be read

| Query | Not read | Reason |
|---|---|---|
| ats pricing | Toggl guide | Returned the blog index, not the guide |
| best ats for small business | Gusto, US Chamber, Capterra | 403 |
| best applicant tracking systems | TechRepublic; Lever | 403; wrong page |
| best recruiting software | Rippling UK, TechRepublic, PeopleManagingPeople, Capterra | 404; 403 |
| SAP SuccessFactors | four SAP pages | 403 |
| candidate sourcing tools | Upwork, PeopleManagingPeople | 403 |
| ai applicant tracking software | Capterra, PeopleManagingPeople | 403 |
| ashby alternatives | Capterra | 403 |
| metaview alternatives | Noota | 404 |
| icims pricing | PeopleManagingPeople | 403 |
| workable pricing | Toggl, PeopleManagingPeople | wrong page; 403 |
| greenhouse ats pricing | Toggl, PeopleManagingPeople | 404; 403 |
| best ai recruiting tools | Upwork | 403 |
| greenhouse integrations | ZoomInfo | 404 |
| what is an ATS | SAP, Oracle | 403 |
| easiest ats to use | G2 | 403 |
