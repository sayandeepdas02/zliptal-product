import { publicConfig } from '@/lib/config';
import { getAllPosts } from '@/lib/blog';
import { getAllArticles } from '@/lib/kb';
import { COMPANY_PROFILES, FOUNDER } from '@/lib/founder';
import { LIFETIME_PRICE, PLAN_PRICING, lifetimeFeatures, planFeatures } from '@/lib/pricing';
import { SITE_DESCRIPTION } from '@/lib/seo';
import { COMPETITORS, comparePath } from '@/components/marketing/compare/data';
import { fill } from '@/components/marketing/compare/fill';
import { GROUP_META, pagePath, pagesIn, type PageGroup } from '@/components/marketing/pages/data';
import { CONTACT } from '@/lib/contact';
import { BRAND, CHANGELOG_URL, CONTACT_EMAIL, FAQ, LEGAL_LINKS, PRODUCT } from '@/components/marketing/landing/content';

/**
 * /llms.txt and /llms-full.txt, in the llmstxt.org format. Both are built from the same content
 * the pages render (product cards, FAQ, prices, comparisons, posts), so they can't drift from
 * the site. llms.txt is the short map; llms-full.txt adds the answers and details inline.
 */

const site = () => publicConfig.appUrl;

function header() {
  return `# ${BRAND}

> ${SITE_DESCRIPTION}

${BRAND} is a web app (${site()}) for founders, hiring managers and small, fast-hiring teams who want an applicant tracking system without the setup and per-seat pricing of an enterprise ATS. Plans: Pro at $${PLAN_PRICING.PRO.monthly}/month, Max at $${PLAN_PRICING.MAX.monthly}/month, or Lifetime at $${LIFETIME_PRICE} once, all with unlimited jobs, candidates and team members. There is no free plan or free trial. Built by ${FOUNDER.name}, an indie hacker.`;
}

function features(detailed: boolean) {
  return `## Features

${PRODUCT.cards
  .map((card) => `- ${card.title}${'plan' in card && card.plan ? ` (${card.plan} plan)` : ''}: ${card.body}`)
  .join('\n')}${detailed ? '' : `\n\nEvery feature is described on the [home page](${site()}/#product).`}`;
}

function pages() {
  return `## Main pages

- [Home](${site()}/): what ${BRAND} does, its features, plans and FAQ
- [Pricing](${site()}/pricing): Pro, Max and Lifetime plans, billing and FAQ
- [About](${site()}/about): who builds ${BRAND}, why, and what it does feature by feature
- [Careers](${site()}/careers): whether ${BRAND} is hiring, served by its own careers page
- [Integrations](${site()}/integrations): email, webhooks and careers embeds, plus what is planned
- [Knowledge base](${site()}/knowledge-base): step-by-step guides for setting up and using ${BRAND}
- [Blog](${site()}/blog): ATS guides, comparisons and alternatives
- [Changelog](${CHANGELOG_URL}): what shipped and when
- [Newsletter](${COMPANY_PROFILES.newsletterUrl}): product updates and hiring notes
- [Comparisons](${site()}/comparisons): how ${BRAND} compares with other ATS and recruiting tools
- [Sign up](${site()}/sign-up): create an account`;
}

function pageGroup(group: PageGroup, detailed: boolean) {
  return `## ${GROUP_META[group].label}

${pagesIn(group)
  .map((p) => `- [${p.name}](${site()}${pagePath(p)}): ${p.metaDescription}${detailed && p.plan ? ` (${p.plan} plan)` : ''}`)
  .join('\n')}`;
}

function comparisons(detailed: boolean) {
  return `## Comparisons

${COMPETITORS.map((c) =>
  detailed
    ? `### ${BRAND} vs ${c.name}\n\n${c.blurb} [Full comparison](${site()}${comparePath(c.slug)})\n\n- Pricing: ${fill(c.pricing)}\n- When to stay with ${c.name}: ${fill(c.stay)}`
    : `- [${BRAND} vs ${c.name}](${site()}${comparePath(c.slug)}): ${c.blurb}`,
).join(detailed ? '\n\n' : '\n')}`;
}

function blog() {
  return `## Blog

${getAllPosts()
  .map((post) => `- [${post.title}](${site()}/blog/${post.slug}): ${post.description}`)
  .join('\n')}`;
}

function knowledgeBase() {
  return `## Knowledge base

${getAllArticles()
  .map((a) => `- [${a.title}](${site()}/knowledge-base/${a.slug}): ${a.description}`)
  .join('\n')}`;
}

function faq(detailed: boolean) {
  return detailed
    ? `## Frequently asked questions\n\n${FAQ.items.map(({ q, a }) => `### ${q}\n\n${a}`).join('\n\n')}`
    : `## Frequently asked questions\n\n${FAQ.items.map(({ q }) => `- ${q}`).join('\n')}\n\nAnswers: [Home page FAQ](${site()}/#faq). The full answers are also in [llms-full.txt](${site()}/llms-full.txt).`;
}

function plans() {
  return `## Plans

### Pro: $${PLAN_PRICING.PRO.monthly}/month or $${PLAN_PRICING.PRO.annual}/year

${planFeatures('PRO').map((f) => `- ${f}`).join('\n')}

### Max: $${PLAN_PRICING.MAX.monthly}/month or $${PLAN_PRICING.MAX.annual}/year

${planFeatures('MAX').map((f) => `- ${f}`).join('\n')}

### Lifetime: $${LIFETIME_PRICE} once

${lifetimeFeatures().map((f) => `- ${f}`).join('\n')}

Details: [Pricing](${site()}/pricing)`;
}

function company() {
  return `## Company and contact

- Founder: ${FOUNDER.name} ([X](${FOUNDER.xUrl}), [LinkedIn](${FOUNDER.linkedinUrl}))
- Support: ${CONTACT.support}
- General questions: ${CONTACT_EMAIL}
- [${BRAND} on LinkedIn](${COMPANY_PROFILES.linkedinUrl})
- [${BRAND} on X](${COMPANY_PROFILES.xUrl})
- [${BRAND} on Instagram](${COMPANY_PROFILES.instagramUrl})
- [${BRAND} on YouTube](${COMPANY_PROFILES.youtubeUrl})
- [${BRAND} on Crunchbase](${COMPANY_PROFILES.crunchbaseUrl})

## Legal

${LEGAL_LINKS.map((link) => `- [${link.label}](${site()}${link.href})`).join('\n')}`;
}

export function llmsTxt(): string {
  return [header(), pages(), pageGroup('product', false), pageGroup('use-cases', false), pageGroup('features', false), features(false), faq(false), comparisons(false), knowledgeBase(), blog(), company()].join('\n\n') + '\n';
}

export function llmsFullTxt(): string {
  return [header(), pages(), pageGroup('product', true), pageGroup('use-cases', true), pageGroup('features', true), features(true), plans(), faq(true), comparisons(true), knowledgeBase(), blog(), company()].join('\n\n') + '\n';
}
