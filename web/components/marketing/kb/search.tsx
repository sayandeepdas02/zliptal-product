'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { TYPE } from '@/components/marketing/landing/primitives';
import { KB_CATEGORY_ORDER, type ArticleMeta } from '@/lib/kb-types';

/** Search box plus the articles grouped by category. Filtering is client-side over build-time data. */
export function KbBrowser({ articles }: { articles: ArticleMeta[] }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const groups = useMemo(() => {
    const matches = articles.filter((a) => !q || `${a.title} ${a.description} ${a.keywords.join(' ')}`.toLowerCase().includes(q));
    const names = Array.from(new Set(matches.map((a) => a.category))).sort((a, b) => {
      const ra = (KB_CATEGORY_ORDER as readonly string[]).indexOf(a);
      const rb = (KB_CATEGORY_ORDER as readonly string[]).indexOf(b);
      return (ra === -1 ? 99 : ra) - (rb === -1 ? 99 : rb);
    });
    return names.map((name) => ({ name, items: matches.filter((a) => a.category === name) }));
  }, [articles, q]);

  return (
    <div className="mx-auto flex w-full max-w-[900px] flex-col gap-10">
      <div>
        <label htmlFor="kb-search" className="sr-only">Search the knowledge base</label>
        <input
          id="kb-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search articles"
          className="w-full rounded-[12px] border border-lp-gray-150 bg-white px-5 py-4 text-[16px] outline-none focus-visible:ring-2 focus-visible:ring-lp-blue-400"
        />
      </div>
      {groups.length === 0 && <p className={cn('text-center text-lp-gray-600', TYPE.body)}>No articles match “{query}”.</p>}
      {groups.map(({ name, items }) => (
        <section key={name} aria-labelledby={`cat-${name}`}>
          <h2 id={`cat-${name}`} className="font-manrope text-[22px] font-semibold tracking-[-0.02em] text-black">{name}</h2>
          <ul className="mt-4 grid gap-3 tablet:grid-cols-2">
            {items.map((a) => (
              <li key={a.slug}>
                <Link
                  href={`/knowledge-base/${a.slug}`}
                  className="flex h-full flex-col gap-1.5 rounded-[15px] bg-white p-5 shadow-[2px_2px_10px_rgba(0,0,0,0.04)] outline-none transition-shadow hover:shadow-[2px_2px_14px_rgba(0,0,0,0.09)] focus-visible:ring-2 focus-visible:ring-lp-blue-400"
                >
                  <span className="font-semibold text-black">{a.title}</span>
                  <span className="text-[14px] leading-[22px] text-lp-gray-600">{a.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
