#!/usr/bin/env node
/**
 * Checks every article in content/kb: `npm run kb:check`, or pass slugs to check only those.
 * Errors break the page or its markup and exit 1; warnings are SEO targets worth fixing before shipping.
 */
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIR = path.join(ROOT, 'content/kb');
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const TITLE_SUFFIX = ' · Zliptal';

const categoryList = /KB_CATEGORY_ORDER = \[([^\]]*)\]/.exec(fs.readFileSync(path.join(ROOT, 'lib/kb-types.ts'), 'utf8'));
const CATEGORIES = (categoryList?.[1] ?? '')
  .split(',')
  .map((s) => s.trim().replace(/^'|'$/g, ''))
  .filter(Boolean);

const pricing = fs.readFileSync(path.join(ROOT, 'lib/pricing.ts'), 'utf8');
const planPrices = [...pricing.matchAll(/(?:monthly|annual):\s*(\d+)/g)].map((m) => m[1]);
const lifetimePrice = '399';

const slugs = fs
  .readdirSync(DIR)
  .filter((f) => f.endsWith('.md'))
  .map((f) => f.replace(/\.md$/, ''));
const only = process.argv.slice(2);
const KNOWN_PAGES = new Set(['/integrations', '/pricing', '/about', '/careers', '/blog', '/comparisons', '/knowledge-base', '/sign-up', '/sign-in']);

/** Markdown with fenced code blanked out (line count kept), so examples inside code blocks aren't checked. */
const stripFences = (md) => md.replace(/^(```|~~~)[\s\S]*?^\1/gm, (b) => b.replace(/[^\n]/g, ''));
const plain = (t) => t.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*_]/g, '').trim();

let errors = 0;
let warnings = 0;

function check(slug) {
  const raw = fs.readFileSync(path.join(DIR, `${slug}.md`), 'utf8');
  const { data, content } = matter(raw);
  const body = stripFences(content);
  const e = [];
  const w = [];

  if (!data.title) e.push('missing title');
  else if (String(data.title).length + TITLE_SUFFIX.length > 70) w.push(`title is ${String(data.title).length + TITLE_SUFFIX.length} chars with suffix (aim for 60)`);

  const d = String(data.description ?? '');
  if (!d) e.push('missing description');
  else if (d.length < 70 || d.length > 160) w.push(`description is ${d.length} chars (aim for 70 to 160)`);

  if (!CATEGORIES.includes(String(data.category))) e.push(`category "${data.category}" is not in KB_CATEGORY_ORDER`);
  if (!ISO_DATE.test(String(data.updated ?? ''))) e.push('updated must be an ISO date (YYYY-MM-DD)');
  if (!Array.isArray(data.takeaways) || data.takeaways.length === 0) e.push('needs at least one takeaway (the short answer)');
  if (/^#\s/m.test(body)) e.push('body has an H1; the page title is the only H1');

  let prev = 1;
  for (const m of body.matchAll(/^(#{2,6})\s/gm)) {
    const level = m[1].length;
    if (level > prev + 1) e.push(`heading level skips from H${prev} to H${level}`);
    prev = level;
  }

  for (const m of content.matchAll(/\]\((\/[^)#\s]*)/g)) {
    const href = m[1];
    const kb = /^\/knowledge-base\/([^/]+)$/.exec(href);
    if (kb ? !slugs.includes(kb[1]) : !KNOWN_PAGES.has(href)) e.push(`internal link ${href} does not resolve`);
  }

  // Prices must be tokens ({{price:...}}) so a price change can never leave an article stale.
  const noTokens = content.replace(/\{\{price:[^}]+\}\}/g, '');
  for (const m of noTokens.matchAll(/\$(\d[\d,]*)/g)) {
    const n = m[1].replace(/,/g, '');
    if (planPrices.includes(n) || n === lifetimePrice) e.push(`price $${n} should be a {{price:...}} token`);
  }
  if (/\bfree\b/i.test(plain(noTokens))) w.push('uses the word "free"; we do not offer a free plan');
  if (!/^## Frequently asked questions/m.test(content)) w.push('no "Frequently asked questions" section (feeds FAQ markup)');

  for (const msg of e) console.log(`  error   ${slug}: ${msg}`);
  for (const msg of w) console.log(`  warning ${slug}: ${msg}`);
  errors += e.length;
  warnings += w.length;
}

for (const slug of only.length ? only : slugs) {
  if (!slugs.includes(slug)) {
    console.log(`  error   ${slug}: no such article`);
    errors++;
    continue;
  }
  check(slug);
}
console.log(`${only.length || slugs.length} article(s): ${errors} error(s), ${warnings} warning(s)`);
process.exit(errors ? 1 : 0);
