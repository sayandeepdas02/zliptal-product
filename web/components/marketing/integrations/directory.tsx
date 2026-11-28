'use client';

import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { TYPE } from '@/components/marketing/landing/primitives';
import { INTEGRATIONS, type IntegrationCategory } from './data';

const CATEGORIES = ['All', ...Array.from(new Set(INTEGRATIONS.map((i) => i.category)))] as ('All' | IntegrationCategory)[];

/** Search box, category chips and the card grid. Data is static, so this stays a tiny client island. */
export function IntegrationsDirectory() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | IntegrationCategory>('All');

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INTEGRATIONS.filter(
      (i) => (category === 'All' || i.category === category) && (!q || `${i.name} ${i.line} ${i.category}`.toLowerCase().includes(q)),
    );
  }, [query, category]);

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-6">
      <div className="flex flex-col gap-4 tablet:flex-row tablet:items-center tablet:justify-between">
        <label className="sr-only" htmlFor="integration-search">Search integrations</label>
        <input
          id="integration-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search integrations"
          className="w-full rounded-[10px] border border-lp-gray-150 bg-white px-4 py-3 text-[16px] outline-none focus-visible:ring-2 focus-visible:ring-lp-blue-400 tablet:max-w-[320px]"
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-[14px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-lp-blue-400',
                category === c ? 'border-lp-blue-500 bg-lp-blue-500 text-white' : 'border-lp-gray-150 bg-white text-lp-gray-700 hover:border-lp-blue-400',
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <p className={cn('py-10 text-center text-lp-gray-600', TYPE.body)}>No integrations match. Try another search, or request one below.</p>
      ) : (
        <ul className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-3">
          {items.map(({ slug, name, line, category: cat, status, plan, icon: Icon }) => (
            <li key={slug} className="flex flex-col gap-3 rounded-[15px] bg-white p-5 shadow-[2px_2px_10px_rgba(0,0,0,0.04)]">
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-10 place-items-center rounded-[10px] bg-lp-blue-50 text-lp-blue-500">
                  <Icon aria-hidden className="size-5" />
                </span>
                <span className="flex flex-wrap justify-end gap-1.5">
                  {plan && <span className="rounded-full bg-lp-gray-50 px-2.5 py-0.5 text-[12px] text-lp-gray-700">{plan} and up</span>}
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-0.5 text-[12px]',
                      status === 'available' ? 'bg-lp-blue-50 text-lp-blue-600' : 'bg-lp-gray-50 text-lp-gray-600',
                    )}
                  >
                    {status === 'available' ? 'Available' : 'Planned'}
                  </span>
                </span>
              </div>
              <h3 className="font-manrope text-[18px] font-semibold text-black">{name}</h3>
              <p className="text-[15px] leading-[23px] text-lp-gray-700">{line}</p>
              <p className="mt-auto text-[13px] text-lp-gray-500">{cat}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
