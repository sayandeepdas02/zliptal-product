# SEO gap analysis: Metaview vs Zliptal (7 Dec 2026)

## What this is, and its limits

- Metaview data comes from reading their sitemap and two posts. Nothing was seen in their `<head>` (titles, schema), and there is no traffic or backlink data.
- Zliptal data comes from the repo and live fetches of zliptal.com.
- No Search Console, no keyword-volume or ranking tool was available (the OpenSEO connection is not authorised). **No volumes or positions are claimed.** The 100 keywords are chosen from search intent and competitor coverage; validate volumes before commissioning pages.
- The web search used here is not Google. It returned no zliptal.com pages for `zliptal`, `site:zliptal.com` or an "ashby alternatives" probe, but that is weak evidence. Check Search Console > Pages for the real indexing state.

## 1. Why Metaview ranks

| Factor | Metaview (observed) | Zliptal (observed) |
|---|---|---|
| Programmatic/long-tail footprint | ~850-900 URLs: ~350 blog posts, ~130 `/integrations/<ATS>`, ~55 `/interview-questions/<competency>`, ~30 case studies, 17 candidate-communication pages | 90 URLs: 41 blog posts, 20 KB guides, 7 comparisons, core pages |
| Query types covered | Commercial (best X, X alternatives, X vs Y) **plus** top-of-funnel (templates, interview questions, Boolean search, job posting examples, resume red flags, adverse impact) | Almost entirely commercial ATS/tool queries and a few how-tos |
| Free assets that earn links | Interview schedule, scorecard, notes and email templates; free AI tool roundups | None |
| Proof | 29 customer pages, G2 ratings quoted in listicles, named authors with dates | No customer pages, no review-site presence, single founder byline |
| Entity/brand | Distinct brand, "Metaview" searched by name | "Zliptal" collides with drug names (Gleptal, Gliptal); near-zero branded demand |
| Page design | Key takeaways, TOC, 5-question FAQ, comparison tables, worked examples, 2,000-3,500 words, ~12 internal links per post | Similar (takeaways, FAQ, price tokens, 1,700-2,500 words). Quality is not the gap |
| Authority | Established domain with the links and mentions that come from funding news, customers and an events/podcast programme ("10x recruiting") | Domain launched Oct 2026; no known backlinks |

Takeaway: Metaview wins on **breadth, proof and authority**, not on on-page technique. Zliptal's pages already follow the same template.

## 2. Why Zliptal is not in the top 3

1. **No authority.** The domain is about two months old with no known backlinks. Page-one results for "best ATS for startups" are Dover, JazzHR, Hibob, Arc, Paraform and Deel: all established, many with large link profiles.
2. **Wrong battleground.** "Best ATS" and "X alternatives" are owned by Capterra, G2, GetApp and the vendors themselves. A new domain does not reach top 3 there without links.
3. **Thin topical map.** About 50 content pages against Metaview's several hundred. Google rewards depth across a topic, and Zliptal has none of the template, interview-question or glossary clusters that bring links.
4. **No linkable assets.** Nothing to cite: no free templates, calculators, original data or reports.
5. **No third-party proof.** No G2/Capterra/Product Hunt listings, customer stories or testimonials. These also feed AI answers (ChatGPT and Perplexity lean on review sites and Reddit).
6. **Weak entity signal.** The brand name is unusual and collides with unrelated drug names, so Google and LLMs have little to anchor "Zliptal = ATS". The Fluxberry to Zliptal rename and the 308 from fluxberry.in also reset any signals built under the old name.
7. **Self-promotion without independence.** Listicles that rank Zliptal and state "no native integrations yet" are honest, but every comparison is written by the vendor. Metaview does the same, but with customer proof and G2 data behind it.
8. **Freshness pattern.** Dozens of posts published in a few weeks, all by one byline, can read as a content burst; the sitemap's `lastmod` values cluster on a few dates.
9. **Possible indexing lag.** The technical setup is sound (robots, sitemap, canonical, JSON-LD, noindex on auth pages), so this is likely not a blocker, but it is unverified without Search Console.

### AI search (ChatGPT, Perplexity, Claude, Gemini)

- Crawling is open (robots allows OAI-SearchBot, ClaudeBot, PerplexityBot and others; llms.txt exists).
- Models cite sources they find in retrieval results and sources with consensus. Zliptal has no third-party mentions (review sites, Reddit, "best of" lists), so it is rarely retrieved.
- The brand string is ambiguous, so even a correct citation is hard to attach to it.

## 3. What will move the needle (in order)

1. **Connect Search Console and Bing Webmaster Tools; submit the sitemap; request indexing for the top 20 URLs.** Confirm what is indexed before anything else.
2. **Build links and mentions.** Product Hunt launch, G2/Capterra/GetApp/SaaSHub/AlternativeTo listings, founder guest posts and podcasts, Hacker News/Indie Hackers/Reddit posts with real data. This is the single biggest gap.
3. **Win the long tail first.** Target queries where aggregators are thin: templates, interview questions by role, job descriptions by role, competitor pricing ("X pricing"), "X vs Y" pairs, integration pages. Aim for top 3 on 3-5 word queries before head terms.
4. **Ship free linkable assets.** Interview scorecard, schedule, rejection-email and offer-letter templates; an ATS cost calculator; a job-description generator.
5. **Add proof.** Two to three customer stories, real screenshots, G2 ratings, and a team/author page with bios (E-E-A-T).
6. **Own the entity.** Add `sameAs` links (LinkedIn, X, Crunchbase, G2, Product Hunt), always write "Zliptal ATS" or "Zliptal, the AI-native ATS" on first mention, and register a Google Business/Knowledge entity where possible.
7. **Publish steadily, not in bursts.** Hold to one to two posts per week, add a second author or reviewer, and refresh `updated` dates only on real edits.
8. **Internal linking.** Link every new page from a hub and to the money pages (`/pricing`, `/comparisons`, `/sign-up`).

Realistic goal: top 3 for long-tail queries within 3-6 months of consistent links and content; top 3 for head terms like "best ATS for startups" is a 12-month-plus target.

## 4. 100 target keywords

Status: **New** = no page yet; **Boost** = a page exists (not verified as ranking) and needs links, depth or a rewrite. Volumes unmeasured.

### ATS (head and comparison) - 25
1. best applicant tracking system for small business (Boost: best-applicant-tracking-systems)
2. best ATS for startups (Boost)
3. best free ATS (New: note Zliptal has no free plan; target "cheapest ATS")
4. cheapest ATS for small business (New)
5. ATS for recruiters (New)
6. open source ATS (New)
7. ATS for agencies (New)
8. what is an ATS (Boost)
9. ATS vs CRM (New)
10. ATS pricing (Boost)
11. ashby alternatives (Boost)
12. greenhouse alternatives (Boost)
13. lever alternatives (New)
14. workable alternatives (Boost)
15. breezy hr alternatives (New)
16. jazzhr alternatives (New)
17. teamtailor alternatives (New)
18. smartrecruiters alternatives (New)
19. bamboohr ats alternatives (New)
20. ashby vs greenhouse (Boost)
21. ashby vs lever (New)
22. greenhouse vs lever (New)
23. ashby pricing (New)
24. lever pricing (New)
25. teamtailor pricing (New)

### Hiring software and process - 20
26. hiring software for small business (New)
27. recruiting software for startups (Boost)
28. recruitment software pricing (New)
29. applicant tracking system features (New)
30. ATS implementation checklist (New)
31. how to choose an ATS (New)
32. ATS migration guide (New)
33. careers page builder (New)
34. free careers page template (New)
35. job posting software (New)
36. multiposting job boards (New)
37. hiring pipeline template (New)
38. candidate pipeline stages (New)
39. recruitment funnel metrics (New)
40. time to hire benchmark (New)
41. cost per hire calculator (New)
42. recruiting metrics dashboard (New)
43. hiring plan template (New)
44. offer letter template (New)
45. rejection email template (New)

### Talent sourcing - 20
46. best candidate sourcing tools (Boost)
47. AI sourcing tools (New)
48. juicebox alternatives (Boost)
49. gem alternatives (New)
50. seekout alternatives (New)
51. hireEZ alternatives (New)
52. linkedin recruiter alternatives (New)
53. linkedin boolean search for recruiters (New)
54. boolean search strings for software engineers (New)
55. github sourcing for recruiters (New)
56. how to source passive candidates (New)
57. candidate outreach email template (New)
58. cold recruiting email examples (New)
59. recruiter outreach on linkedin message templates (New)
60. sourcing vs recruiting (New)
61. talent pool template (New)
62. talent sourcing strategy (New)
63. people search for recruiting (New)
64. contact enrichment for recruiters (New)
65. AI vs boolean sourcing (New)

### AI recruiting and screening - 15
66. best AI recruiting tools (Boost)
67. AI resume screening (Boost)
68. AI resume screening tools (New)
69. AI candidate scoring (New)
70. AI recruiting agents (New)
71. agentic AI for recruiting (New)
72. AI applicant ranking software (New)
73. AI interview notetaker for recruiters (New)
74. metaview alternatives (Boost)
75. interview intelligence software (New)
76. bias in AI hiring (New)
77. adverse impact four-fifths rule (New)
78. AI job description generator (New)
79. AI hiring compliance (New)
80. NYC local law 144 AI hiring (New)

### Interviewing and job descriptions - 20
81. interview scorecard template (New)
82. structured interview questions (New)
83. behavioral interview questions (New)
84. software engineer interview questions (New)
85. product manager interview questions (New)
86. sales interview questions (New)
87. phone screen questions for recruiters (New)
88. interview schedule template (New)
89. interview feedback form template (New)
90. how to write a job description (Boost)
91. software engineer job description (Boost)
92. product manager job description (New)
93. sales development representative job description (New)
94. gtm engineer job description (Boost)
95. how to hire a software engineer (Boost)
96. how to hire your first employee (New)
97. how to hire a founding engineer (Boost)
98. hiring checklist for startups (New)
99. employee referral program template (New)
100. onboarding checklist template (New)

## 5. Where Zliptal can credibly win first

- **Where Zliptal is unique:** per-applicant AI scoring with written reasoning, flat price with unlimited seats, Lifetime plan. Build pages around "ATS with unlimited seats", "ATS flat price", "ATS without per-seat pricing" (a post exists: per-seat-vs-flat-price-ats, which should be boosted).
- **Competitor pricing pages** (Ashby, Lever, Teamtailor, Breezy) have high buyer intent, thin competition and a natural Zliptal comparison.
- **Template and interview-question clusters** earn links that lift the whole domain.

## 6. Verification checklist

- Search Console: indexed pages, impressions by query, any "Crawled, not indexed".
- Check each priority page with the URL Inspection tool.
- Pull volumes and current positions for the 100 keywords from an SEO tool before committing to pages.
- Re-check rankings every two weeks.
