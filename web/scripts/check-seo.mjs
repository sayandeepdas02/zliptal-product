#!/usr/bin/env node
/**
 * Technical SEO check for a running site: `npm run seo:check -- https://zliptal.com`
 * (defaults to http://localhost:3000). Crawls as Googlebot from robots.txt and the sitemap:
 *
 * - robots.txt, sitemap.xml and llms.txt answer 200, and the sitemap is well-formed
 * - every sitemap URL answers 200 with no redirect, is not blocked by robots.txt and is not noindex
 * - every page has a title, a meta description, a self-referencing canonical, one H1,
 *   no skipped heading levels, Open Graph and X card tags, valid JSON-LD, and alt text on images
 * - titles and descriptions are unique across the sitemap
 * - every internal link (and every link in llms.txt) resolves without a redirect or error
 * - indexable pages the crawl reached through links but that the sitemap leaves out
 *
 * Errors exit 1; warnings are worth a look but don't fail the run. No dependencies:
 * the HTML is read with regular expressions, which is enough for markup React renders.
 */

const base = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '');
const origin = new URL(base).origin;
const UA = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
const CONCURRENCY = 6;
/** The production origin (from robots.txt's Sitemap line); its URLs are mapped onto `origin` when checking another host. */
let siteOrigin = origin;
const onThisHost = (url) => {
  const u = new URL(url);
  return u.origin === siteOrigin ? `${origin}${u.pathname}${u.search}${u.hash}` : u.toString();
};

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

async function get(url, { method = 'GET' } = {}) {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { method, redirect: 'manual', headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30000) });
      const body = method === 'GET' ? await res.text() : '';
      return { status: res.status, headers: res.headers, body, location: res.headers.get('location') };
    } catch (e) {
      if (attempt >= 2) return { status: 0, headers: new Headers(), body: '', error: String(e) };
    }
  }
}

async function pool(items, worker) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (queue.length) await worker(queue.shift());
    }),
  );
}

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');
const text = (html) => decode(html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}=(?:"([^"]*)"|'([^']*)')`, 'i'));
  return m ? decode(m[1] ?? m[2]) : undefined;
};
const meta = (head, key) => {
  for (const tag of head.match(/<meta\b[^>]*>/gi) ?? []) {
    if (attr(tag, 'name') === key || attr(tag, 'property') === key) return attr(tag, 'content');
  }
  return undefined;
};
const normalize = (url) => {
  const u = new URL(url);
  u.hash = '';
  return u.toString();
};

// --- robots.txt: the `*` group's rules, matched the way Google does (longest match wins, `$` anchors) ---
function robotsRules(body, agent = '*') {
  const groups = [];
  let current = null;
  let lastWasAgent = false;
  for (const raw of body.split('\n')) {
    const line = raw.replace(/#.*/, '').trim();
    const [key, ...rest] = line.split(':');
    const value = rest.join(':').trim();
    if (!key) continue;
    if (/^user-agent$/i.test(key)) {
      if (!lastWasAgent) groups.push((current = { agents: [], rules: [] }));
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (current && /^(allow|disallow)$/i.test(key) && value) current.rules.push({ allow: /^allow$/i.test(key), path: value });
    }
  }
  return (groups.find((g) => g.agents.includes(agent.toLowerCase())) ?? groups.find((g) => g.agents.includes('*')))?.rules ?? [];
}
function blockedBy(rules, path) {
  let best = null;
  for (const rule of rules) {
    const pattern = rule.path.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
    if (new RegExp(`^${pattern.endsWith('\\$') ? pattern.slice(0, -2) + '$' : pattern}`).test(path)) {
      if (!best || rule.path.length > best.path.length || (rule.path.length === best.path.length && rule.allow)) best = rule;
    }
  }
  return best && !best.allow ? best.path : null;
}

// --- one HTML page ---
function auditPage(url, res, { report = true } = {}) {
  const err = report ? (w, m) => errors.push(`${w}: ${m}`) : () => {};
  const warn = report ? (w, m) => warnings.push(`${w}: ${m}`) : () => {};
  const html = res.body;
  const realHead = html.match(/<head(?:\s[^>]*)?>([\s\S]*?)<\/head>/i)?.[1] ?? '';
  // Next can stream metadata into <body> (it ends up in <head> only after hydration). Read it from the
  // whole document, scripts removed, and flag tags that a crawler not running JavaScript sees outside <head>.
  const head = html.replace(/<script\b[\s\S]*?<\/script>/gi, '');
  // Visible markup only: scripts (the RSC payload included) and styles removed, JSON-LD kept apart.
  const jsonLd = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  const bodyHtml = (html.match(/<body(?:\s[^>]*)?>([\s\S]*)<\/body>/i)?.[1] ?? html)
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<template\b[\s\S]*?<\/template>/gi, '');

  const page = { url, links: new Set(), images: [] };
  page.title = text(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '');
  page.description = meta(head, 'description');
  const robots = `${meta(head, 'robots') ?? ''} ${res.headers.get('x-robots-tag') ?? ''}`.toLowerCase();
  page.noindex = /noindex/.test(robots);
  const canonicalTag = (head.match(/<link\b[^>]*rel="canonical"[^>]*>/i) ?? [])[0];
  page.canonical = canonicalTag ? attr(canonicalTag, 'href') : undefined;
  if (page.title && !/<title[^>]*>/i.test(realHead)) err(url, '<title> is outside <head> in the server HTML (streamed metadata)');
  if (page.canonical && !/rel="canonical"/i.test(realHead)) err(url, 'canonical link is outside <head> in the server HTML (Google ignores it there)');

  if (!page.title) err(url, 'missing <title>');
  else if (page.title.length > 65) warn(url, `title is ${page.title.length} characters (search results show about 60): "${page.title}"`);
  if (!page.description) err(url, 'missing meta description');
  else if (page.description.length < 70 || page.description.length > 170)
    warn(url, `meta description is ${page.description.length} characters (aim for 70–160)`);
  if (!page.canonical) err(url, 'missing canonical link');
  else if (normalize(onThisHost(new URL(page.canonical, url).toString())) !== normalize(url)) err(url, `canonical points elsewhere: ${page.canonical}`);

  for (const key of ['og:title', 'og:description', 'og:image', 'og:url', 'og:type', 'twitter:card']) {
    if (!meta(head, key)) err(url, `missing ${key}`);
  }
  page.ogImage = meta(head, 'og:image');
  const ogUrl = meta(head, 'og:url');
  if (ogUrl && normalize(onThisHost(new URL(ogUrl, url).toString())) !== normalize(url)) warn(url, `og:url differs from the page URL: ${ogUrl}`);
  if (/localhost|127\.0\.0\.1/.test(head) && !/localhost|127\.0\.0\.1/.test(origin)) err(url, 'head references localhost');

  // Headings, in document order.
  const headings = [...bodyHtml.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({ level: Number(m[1]), text: text(m[2]) }));
  page.h1 = headings.filter((h) => h.level === 1).map((h) => h.text);
  if (page.h1.length === 0) err(url, 'no <h1>');
  if (page.h1.length > 1) err(url, `${page.h1.length} <h1> elements: ${page.h1.map((t) => `"${t}"`).join(', ')}`);
  for (const h of headings) if (!h.text) warn(url, `empty <h${h.level}>`);
  let prev = 0;
  for (const h of headings) {
    if (prev && h.level > prev + 1) warn(url, `heading skips a level: <h${prev}> to <h${h.level}> "${h.text}"`);
    prev = h.level;
  }
  if (!/<main\b/i.test(bodyHtml)) warn(url, 'no <main> element');

  // Structured data.
  page.schemaTypes = [];
  if (jsonLd.length === 0) warn(url, 'no JSON-LD structured data');
  for (const block of jsonLd) {
    try {
      const data = JSON.parse(block);
      const walk = (node) => {
        if (Array.isArray(node)) return node.forEach(walk);
        if (node && typeof node === 'object') {
          if (node['@type']) page.schemaTypes.push(...[].concat(node['@type']));
          Object.values(node).forEach(walk);
        }
      };
      walk(data);
      const s = JSON.stringify(data);
      if (/localhost|127\.0\.0\.1/.test(s) && !/localhost|127\.0\.0\.1/.test(origin)) err(url, 'JSON-LD references localhost');
    } catch (e) {
      err(url, `JSON-LD does not parse: ${e.message}`);
    }
  }

  // Images: every <img> needs an alt attribute (empty for decorative ones).
  for (const tag of bodyHtml.match(/<img\b[^>]*>/gi) ?? []) {
    const src = attr(tag, 'src') ?? '';
    if (attr(tag, 'alt') === undefined) err(url, `<img> without alt: ${src.slice(0, 80)}`);
    if (src && !src.startsWith('data:')) page.images.push(onThisHost(new URL(decode(src), url).toString()));
  }

  // Internal links. A link that isn't an <a href> can't be crawled, so JS-only nav would be missed here (on purpose).
  for (const tag of bodyHtml.match(/<a\b[^>]*>/gi) ?? []) {
    const href = attr(tag, 'href');
    if (href === undefined) {
      warn(url, `<a> without href: ${tag.slice(0, 80)}`);
      continue;
    }
    if (/^(mailto:|tel:|javascript:|#)/i.test(href)) continue;
    let target;
    try {
      target = new URL(href, url);
    } catch {
      err(url, `unparseable link: ${href}`);
      continue;
    }
    target = new URL(onThisHost(target.toString()));
    if (target.origin === origin) page.links.add(normalize(target));
    else if (/localhost|127\.0\.0\.1/.test(target.host)) err(url, `link to ${target.host}: ${href}`);
  }
  return page;
}

async function main() {
  console.log(`Checking ${base}\n`);

  const robots = await get(`${base}/robots.txt`);
  if (robots.status !== 200) err('/robots.txt', `HTTP ${robots.status}`);
  if (!/^sitemap:\s*https:\/\//im.test(robots.body)) warn('/robots.txt', 'no absolute https Sitemap line');
  const rules = robotsRules(robots.body);
  const googleRules = robotsRules(robots.body, 'googlebot');

  const llms = await get(`${base}/llms.txt`);
  if (llms.status !== 200) err('/llms.txt', `HTTP ${llms.status}`);
  else if (!/^# /m.test(llms.body)) err('/llms.txt', 'no top-level "# " title');

  const sitemap = await get(`${base}/sitemap.xml`);
  if (sitemap.status !== 200) err('/sitemap.xml', `HTTP ${sitemap.status}`);
  if (!/^<\?xml[\s\S]*<urlset[^>]*xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"/.test(sitemap.body.trim()))
    err('/sitemap.xml', 'not a sitemaps.org <urlset>');
  const opened = (sitemap.body.match(/<url>/g) ?? []).length;
  const closed = (sitemap.body.match(/<\/url>/g) ?? []).length;
  if (opened !== closed) err('/sitemap.xml', `malformed: ${opened} <url> vs ${closed} </url>`);
  const locs = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1].trim()));
  const lastmods = [...sitemap.body.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
  if (locs.length > 50000) err('/sitemap.xml', `${locs.length} URLs (limit 50,000 per file)`);
  for (const d of lastmods) if (Number.isNaN(Date.parse(d)) || Date.parse(d) > Date.now() + 86400000) err('/sitemap.xml', `bad lastmod ${d}`);
  const seen = new Set();
  for (const loc of locs) {
    if (seen.has(loc)) err('/sitemap.xml', `duplicate ${loc}`);
    seen.add(loc);
  }

  // The sitemap and llms.txt list the production URLs (the host robots.txt names); when checking
  // another host, map those onto it. Links to other sites stay as they are.
  siteOrigin = (() => {
    const m = robots.body.match(/^sitemap:\s*(\S+)/im);
    try {
      return m ? new URL(m[1]).origin : origin;
    } catch {
      return origin;
    }
  })();
  const toLocal = onThisHost;
  const sitemapHost = locs[0] ? new URL(locs[0]).origin : siteOrigin;
  for (const loc of locs) {
    if (!loc.startsWith('https://') && !/localhost/.test(loc)) err('/sitemap.xml', `not https: ${loc}`);
    if (new URL(loc).origin !== sitemapHost) err('/sitemap.xml', `mixed hosts: ${loc}`);
  }

  // Crawl the sitemap.
  const pages = [];
  await pool(locs, async (loc) => {
    const url = toLocal(loc);
    const path = new URL(url).pathname;
    const blocked = blockedBy(rules, path) ?? blockedBy(googleRules, path);
    if (blocked) err(path, `in the sitemap but blocked by robots.txt (${blocked})`);
    const res = await get(url);
    if (res.status !== 200) {
      err(path, `in the sitemap but answers HTTP ${res.status}${res.location ? ` -> ${res.location}` : ''}`);
      return;
    }
    const page = auditPage(url, res);
    if (page.noindex) err(path, 'in the sitemap but noindex');
    pages.push(page);
  });

  // Uniqueness.
  for (const key of ['title', 'description']) {
    const by = new Map();
    for (const p of pages) if (p[key]) by.set(p[key], [...(by.get(p[key]) ?? []), new URL(p.url).pathname]);
    for (const [value, urls] of by) if (urls.length > 1) err(urls.join(', '), `share the ${key} "${value.slice(0, 70)}"`);
  }

  // Internal links, share images, page images and llms.txt links all have to resolve directly.
  const sitemapPaths = new Set(locs.map((l) => new URL(l).pathname));
  const linkSources = new Map();
  for (const p of pages) for (const l of p.links) linkSources.set(l, linkSources.get(l) ?? new URL(p.url).pathname);
  const llmsLinks = [...llms.body.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)]
    .map((m) => toLocal(m[1]))
    .filter((l) => new URL(l).origin === origin);
  for (const l of llmsLinks) if (!linkSources.has(l)) linkSources.set(l, '/llms.txt');
  const assets = new Map();
  for (const p of pages) {
    if (p.ogImage) assets.set(toLocal(new URL(p.ogImage, p.url).toString()), `${new URL(p.url).pathname} og:image`);
    for (const img of p.images) if (new URL(img).origin === origin) assets.set(img, new URL(p.url).pathname);
  }

  const notInSitemap = [];
  await pool([...linkSources.keys()], async (link) => {
    const u = new URL(link);
    if (blockedBy(rules, u.pathname)) return; // e.g. links into the dashboard; robots keeps crawlers out
    const res = await get(link);
    const from = linkSources.get(link);
    if (res.status >= 300 && res.status < 400) err(from, `links to ${u.pathname}${u.search}, which redirects (${res.status}) to ${res.location}`);
    else if (res.status !== 200) err(from, `links to ${u.pathname}${u.search}, which answers HTTP ${res.status}`);
    else if (!sitemapPaths.has(u.pathname) && /text\/html/.test(res.headers.get('content-type') ?? '')) {
      const page = auditPage(link, res, { report: false });
      const canonicalPath = page.canonical ? new URL(page.canonical, link).pathname : u.pathname;
      if (!page.noindex && canonicalPath === u.pathname) notInSitemap.push(`${u.pathname} (linked from ${from})`);
    }
  });
  await pool([...assets.keys()], async (asset) => {
    const res = await get(asset);
    const type = res.headers.get('content-type') ?? '';
    if (res.status !== 200) err(assets.get(asset), `image ${new URL(asset).pathname} answers HTTP ${res.status}`);
    else if (!/^image\//.test(type)) err(assets.get(asset), `image ${new URL(asset).pathname} is served as ${type}`);
  });
  for (const p of notInSitemap) warn(p, 'indexable page missing from the sitemap');

  // Report.
  console.log(`${locs.length} sitemap URLs, ${pages.length} pages audited, ${linkSources.size} internal links, ${assets.size} images checked\n`);
  for (const p of pages.sort((a, b) => a.url.localeCompare(b.url))) {
    console.log(`${new URL(p.url).pathname}\n  title: ${p.title}\n  h1: ${p.h1.join(' | ') || '—'}\n  schema: ${[...new Set(p.schemaTypes)].join(', ') || '—'}`);
  }
  if (warnings.length) console.log(`\n${warnings.length} warning(s):\n${warnings.map((w) => `  ⚠ ${w}`).join('\n')}`);
  if (errors.length) {
    console.log(`\n${errors.length} error(s):\n${errors.map((e) => `  ✗ ${e}`).join('\n')}`);
    process.exit(1);
  }
  console.log('\nNo errors.');
}

main();
