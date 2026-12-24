# Reconciling the live Google check (23 Dec) with the earlier SERP report (22 Dec)

Inputs: the live SERP check you pasted (done in a real browser, US/English, desktop) and `docs/seo-serp-gap-report-2026-12-22.md` (web-search tool, no live ranks). I have not independently verified anything in the live check; this document treats it as the better source on rankings and SERP layout, and the earlier report as the better source on competitor page contents. The live check says it never found the earlier report, so it made no comparison. This is that comparison.

## 1. Where the live check changes my earlier conclusions

| Topic | Earlier report | Live check | Verdict |
|---|---|---|---|
| Our best-performing pages | Listed SAP, Greenhouse integrations and Lever integrations as "Med-High / High" by GSC position | SAP ~#4 and cited twice in the AI Overview; Lever ~#8; Greenhouse ~#26 (GSC panel: 227 impressions, +167%, avg 29.8) | **Confirmed, and stronger.** Integration pages are our one repeatable win. Caveat: three pages, small impression counts. The likelier reason is weak competition (no strong independent listicles), not a template trick. |
| `ats-pricing` | Retitle for "cost", add bands and calculator | Google's cached title is still the pre-rewrite one (dated 27 Nov); the page was rewritten 21 Dec | **New and important.** Most of the 611 impressions at position 66 were earned by the *old* page. Treat that position as a baseline for the old version, not a verdict on the new one. Request indexing, then re-measure in 2 to 3 weeks before judging the rewrite. |
| Other Dec 21 rewrites | Not noticed | Many pages were updated on 21 Dec | Same caveat applies to every page rewritten on that date. Position data in the exports predates those edits. |
| `best recruiting software` | Flagged 154 impressions at 8.5, zero clicks | GSC panel shows 8.6 avg, 158 impressions, 0 clicks, but we were not in the top 30 on a live US desktop search | **Open question, probably country.** Averages hide spread. The check was US-only and signed in. Our traffic may be largely non-US (queries like "ats pricing india" exist). Filter this query by country and device in Search Console before changing the page. |
| `metaview-alternatives` | "Med-High winnable" | Category mismatch: Metaview is interview intelligence, not an ATS | **I was too optimistic.** Downgrade to Medium-Low. Keep the page, stop investing in it. |
| `icims-alternatives` | Medium | Buyer-tier mismatch (enterprise vs small team) | Agree. Medium-Low. |
| "does an ATS reject resumes" | I recommended a standalone page | Whole SERP is job-seeker advice | **I was wrong. Drop it.** Our existing section is enough. |
| Greenhouse + BigQuery | I recommended adding sections | SERP is ETL vendors (Airbyte, Skyvia, CData) | **Partly right.** Your GSC data shows us at position 3.4 for "sync greenhouse and workday into bigquery" (7 impressions). Keep a short section; do not build a page. |
| `ai-interview-tools` | Retitle toward the employer notetaker query | Suggests a separate, narrower page | **Reasonable, with a risk.** A second page can compete with the first. Safer order: retitle and refocus the existing page first (it already has the legal and price content); split only if it still doesn't rank. Note the live check says no independent comparison articles exist; I read Dover, Pin and Greenhouse comparison posts, which are vendor-written. Both can be true. |
| `what-is-an-applicant-tracking-system` | Low, split into sub-queries | Not worth chasing | Agree. Minus the "does an ATS reject resumes" sub-query (above). |
| Video | Not in my report | AI Overviews on AI-tool queries cite YouTube creators | Worth a cheap test on one page. I would not rank it above calculators or citations, since it is correlation from a few SERPs. |
| Future-dated posts | 8 posts | Confirmed for 2 | **Re-checked today:** 6 remain, see section 3. |

## 2. What the live check did not tell us

It reports an exact position for only four queries (SAP ~4, Lever ~8, Greenhouse ~26, startups ~27). For most others it says only "winnable with links". Search Console says we average 14.6 for `icims pricing`, 17 for `ashby pricing`, 24 for `greenhouse pricing` and 39.5 for `workable pricing`, but the live check does not say whether those showed up. So I cannot yet tell whether they are real page-2 rankings or country-driven averages. This is the next thing to ask for.

Follow-up for the browsing session (position only, 5 minutes): for each of the 25 queries, record our position in the US top 30, and repeat in a logged-out window. Then compare with Search Console filtered to United States.

## 3. Date problem, re-checked in the repo today (23 Dec)

Six posts are dated after today. `web/lib/blog.ts` does not filter by date, `updated` falls back to `date`, and `app/sitemap.ts` reads `post.updated`, so these posts are live, in the sitemap with future `lastmod`, and emit future `datePublished` in schema.

| Post | `date` |
|---|---|
| cost-per-hire | 2026-12-24 |
| employee-referral-program | 2026-12-24 |
| ai-interview-tools | 2026-12-25 |
| chatgpt-prompts-for-recruiters | 2026-12-25 |
| recruitment-crm | 2026-12-26 |
| when-to-hire-your-first-recruiter | 2026-12-26 |

(`job-description-templates` and `time-to-hire` are dated today, so they are no longer in the future.) Two ways to fix it: set the dates to today or earlier, or make the loader hide posts whose date is in the future, if they were meant to be scheduled. I have not changed anything.

## 4. Merged priority list

Do first (cheap, certain):
1. Fix the six future dates (section 3).
2. Search Console: Request Indexing on the pages rewritten on 21 Dec, starting with `ats-pricing`. Quota is limited, so start with the ten most important. This does not guarantee a recrawl.
3. Search Console: filter `best recruiting software` and the pricing queries by country and device.
4. Ask the browsing session for the per-query US positions (section 2).

Then, in this order:
5. **Integration pages.** Defend SAP, Lever and Greenhouse (add the missing sections from the earlier report). Build new ones for Ashby, Workable, BambooHR, JazzHR and Rippling. Skip iCIMS and Workday: those buyers are enterprise, the same mismatch the live check found on `icims-alternatives`. `tools-that-integrate-with-ashby` already exists, so extend it.
6. **Calculators** (ATS cost, cost per hire). Unchanged: nobody has one, and they are linkable.
7. **Primary-source citations** on the pricing cluster. Unchanged.
8. **Title and heading fixes** for query wording, including the Juicebox, ATS cost and employer-notetaker variants.
9. **One video test** on `best-ai-recruiting-tools`.
10. **Links.** Still the main factor on every query where the readable competitors are weak and we are still low.

Stop spending time on: Metaview and iCIMS alternatives, "what is an ATS", bare "ai interview tools", "does an ATS reject resumes", Greenhouse BigQuery as a page.
