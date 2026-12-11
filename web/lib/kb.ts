import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { extractFaqs, extractHeadings, fillPrices } from './blog';
import { KB_CATEGORY_ORDER, type Article, type ArticleMeta } from './kb-types';

export type { Article, ArticleMeta } from './kb-types';

/**
 * File-based knowledge base, built like the blog: articles are markdown files in `content/kb`
 * (the filename is the slug), read at build time so every route is static. Prices use the same
 * `{{price:...}}` tokens as blog posts. Server-only (`node:fs`).
 */
const DIR = path.join(process.cwd(), 'content/kb');

function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String).filter(Boolean) : [];
}

function parse(slug: string, raw: string): Article {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const yaml = require('js-yaml');
  const { data, content: source } = matter(raw, {
    engines: { yaml: { parse: (s: string) => yaml.load(s) as Record<string, unknown> } },
  });
  const content = fillPrices(source);
  return {
    slug,
    title: String(data.title ?? slug),
    description: String(data.description ?? ''),
    category: String(data.category ?? 'Getting started'),
    order: Number(data.order ?? 100),
    updated: data.updated instanceof Date ? data.updated.toISOString().slice(0, 10) : String(data.updated ?? ''),
    keywords: stringList(data.keywords),
    content,
    headings: extractHeadings(content),
    takeaways: stringList(data.takeaways).map(fillPrices),
    faqs: extractFaqs(content),
    readingTime: Math.max(1, Math.round(content.trim().split(/\s+/).length / 220)),
  };
}

const rank = (category: string) => {
  const i = (KB_CATEGORY_ORDER as readonly string[]).indexOf(category);
  return i === -1 ? KB_CATEGORY_ORDER.length : i;
};

function loadAll(): Article[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => parse(f.replace(/\.md$/, ''), fs.readFileSync(path.join(DIR, f), 'utf8')))
    .sort((a, b) => rank(a.category) - rank(b.category) || a.order - b.order || a.title.localeCompare(b.title));
}

function toMeta({ slug, title, description, category, order, updated, keywords }: Article): ArticleMeta {
  return { slug, title, description, category, order, updated, keywords };
}

export const getAllArticles = (): ArticleMeta[] => loadAll().map(toMeta);
export const getArticle = (slug: string): Article | null => loadAll().find((a) => a.slug === slug) ?? null;

/** Same category first, in reading order; falls back to the rest. */
export function getRelatedArticles(slug: string, limit = 3): ArticleMeta[] {
  const all = loadAll();
  const current = all.find((a) => a.slug === slug);
  if (!current) return [];
  return all
    .filter((a) => a.slug !== slug)
    .sort((a, b) => Number(b.category === current.category) - Number(a.category === current.category))
    .slice(0, limit)
    .map(toMeta);
}
