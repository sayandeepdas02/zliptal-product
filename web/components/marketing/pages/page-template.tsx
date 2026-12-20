import Link from 'next/link';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { publicConfig } from '@/lib/config';
import { SCHEMA_IDS, faqJsonLd, jsonLdScript } from '@/lib/seo';
import { Appear, Reveal } from '@/components/marketing/landing/motion';
import { GradientButton, GridBackdrop, IconTile, Pill, SectionHeader, TYPE } from '@/components/marketing/landing/primitives';
import { BRAND } from '@/components/marketing/landing/content';
import { GROUP_META, pagePath, relatedPage, type PageContent } from './data';

const SECTION = 'px-5 py-[50px] tablet:px-[50px] tablet:py-[70px] desktop:px-[70px]';

function pageJsonLd(page: PageContent) {
  const url = `${publicConfig.appUrl}${pagePath(page)}`;
  return {
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        name: page.metaTitle,
        url,
        description: page.metaDescription,
        isPartOf: { '@id': SCHEMA_IDS.website },
        about: { '@id': SCHEMA_IDS.software },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: publicConfig.appUrl },
          { '@type': 'ListItem', position: 2, name: page.name, item: url },
        ],
      },
      faqJsonLd(page.faq),
    ],
  };
}

/**
 * One template for the product, use-case and feature pages: hero, highlights, steps, related
 * pages, FAQ and a closing call to action. The words live in ./data.
 */
export function MarketingPage({ page }: { page: PageContent }) {
  const Icon = page.icon;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(pageJsonLd(page)) }} />

      <header className="relative px-5 pb-[50px] pt-[140px] tablet:px-[50px] tablet:pb-[60px] tablet:pt-[200px] desktop:px-[70px]">
        <GridBackdrop />
        <Appear className="relative mx-auto flex max-w-[760px] flex-col items-center text-center">
          <Pill>{page.pill}</Pill>
          <h1 className={cn('mt-2.5 text-balance text-black', TYPE.h2)}>{page.title}</h1>
          <p className={cn('mt-6 max-w-[600px] text-pretty text-lp-gray-700', TYPE.body)}>{page.lead}</p>
          {page.plan && (
            <p className={cn('mt-4 text-lp-gray-600', TYPE.pill)}>Available on the {page.plan} plan</p>
          )}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <GradientButton href="/sign-up">Get Started</GradientButton>
            <Link
              href="/pricing"
              className={cn(
                'rounded-[40px] px-[18px] py-[10px] text-black outline-none ring-1 ring-black/10 transition-colors hover:bg-lp-gray-50',
                'focus-visible:ring-2 focus-visible:ring-lp-blue-400',
                TYPE.button,
              )}
            >
              See pricing
            </Link>
          </div>
        </Appear>
      </header>

      <section className={SECTION} aria-labelledby="highlights">
        <Reveal className="mx-auto flex max-w-[1060px] flex-col gap-10">
          <SectionHeader
            pill={GROUP_META[page.group].label}
            title={<span id="highlights">{page.highlightsTitle}</span>}
            lead={`How ${BRAND} helps, in a line each.`}
            titleClassName="max-w-[620px]"
          />
          <ul className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-3">
            {page.highlights.map((item, i) => (
              <li key={item.title} className="flex flex-col gap-3 rounded-[15px] bg-white p-5 shadow-[2px_2px_10px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.03]">
                {i === 0 ? <IconTile><Icon className="size-6" strokeWidth={1.75} /></IconTile> : (
                  <span aria-hidden className="flex size-10 items-center justify-center rounded-[7px] bg-lp-blue-50 text-lp-blue-500">
                    <Check className="size-5" strokeWidth={2.25} />
                  </span>
                )}
                <h3 className={cn('text-black', TYPE.label)}>{item.title}</h3>
                <p className={cn('text-pretty text-lp-gray-700', TYPE.body)}>{item.body}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {page.sections && page.sections.length > 0 && (
        <section className={cn(SECTION, 'pt-0')} aria-label={`More about ${page.name.toLowerCase()}`}>
          <div className="mx-auto flex max-w-[760px] flex-col gap-12">
            {page.sections.map((sec) => (
              <Reveal key={sec.title} className="flex flex-col gap-4">
                <h2 className={cn('text-balance text-black', TYPE.title)}>{sec.title}</h2>
                {sec.paragraphs?.map((para) => (
                  <p key={para} className={cn('text-pretty text-lp-gray-700', TYPE.body)}>{para}</p>
                ))}
                {sec.bullets && (
                  <ul className="flex flex-col gap-3">
                    {sec.bullets.map((b) => (
                      <li key={b} className={cn('flex gap-3 text-pretty text-lp-gray-700', TYPE.body)}>
                        <span aria-hidden className="mt-[3px] flex size-5 shrink-0 items-center justify-center rounded-full bg-lp-blue-50 text-lp-blue-500">
                          <Check className="size-3.5" strokeWidth={2.5} />
                        </span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {sec.closing && <p className={cn('text-pretty text-lp-gray-700', TYPE.body)}>{sec.closing}</p>}
                {sec.link && (
                  <Link
                    href={sec.link.href}
                    className={cn('w-fit rounded-sm text-lp-blue-500 underline underline-offset-4 outline-none hover:text-lp-blue-600 focus-visible:ring-2 focus-visible:ring-lp-blue-400', TYPE.label)}
                  >
                    {sec.link.label}
                  </Link>
                )}
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <section className={cn(SECTION, 'bg-lp-blue-50/60')} aria-labelledby="steps">
        <Reveal className="mx-auto flex max-w-[1060px] flex-col gap-10">
          <SectionHeader
            pill="How it works"
            title={<span id="steps">{page.stepsTitle}</span>}
            lead="Three steps from setup to result."
            titleClassName="max-w-[620px]"
          />
          <ol className="grid gap-4 desktop:grid-cols-3">
            {page.steps.map((step, i) => (
              <li key={step.title} className="flex flex-col gap-3 rounded-[15px] bg-white p-5 shadow-[2px_2px_10px_rgba(0,0,0,0.04)]">
                <span aria-hidden className="font-manrope text-[14px] font-semibold text-lp-blue-500">
                  Step {i + 1}
                </span>
                <h3 className={cn('text-black', TYPE.label)}>{step.title}</h3>
                <p className={cn('text-pretty text-lp-gray-700', TYPE.body)}>{step.body}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      <section className={SECTION} aria-labelledby="related">
        <Reveal className="mx-auto flex max-w-[1060px] flex-col gap-8">
          <h2 id="related" className={cn('text-center text-black', TYPE.title)}>
            Keep exploring
          </h2>
          <ul className="grid gap-4 tablet:grid-cols-3">
            {page.related.map(relatedPage).map((r) => {
              const RelIcon = r.icon;
              return (
                <li key={`${r.group}/${r.slug}`}>
                  <Link
                    href={pagePath(r)}
                    className="flex h-full flex-col gap-3 rounded-[15px] bg-white p-5 shadow-[2px_2px_10px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.03] outline-none transition-shadow hover:shadow-[2px_6px_18px_rgba(0,0,0,0.08)] focus-visible:ring-2 focus-visible:ring-lp-blue-400"
                  >
                    <span aria-hidden className="flex size-8 items-center justify-center rounded-[8px] bg-lp-blue-50 text-lp-blue-500">
                      <RelIcon className="size-4" strokeWidth={2} />
                    </span>
                    <span className={cn('text-black', TYPE.label)}>{r.name}</span>
                    <span className={cn('text-pretty text-lp-gray-700', TYPE.body)}>{r.lead}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </section>

      <section className={cn(SECTION, 'pt-0')} aria-labelledby="faq">
        <Reveal className="mx-auto flex max-w-[760px] flex-col gap-6">
          <h2 id="faq" className={cn('text-center text-black', TYPE.title)}>
            Questions about {page.name.toLowerCase()}
          </h2>
          <div className="flex flex-col gap-3">
            {page.faq.map((item) => (
              <details key={item.q} className="group rounded-[15px] bg-white p-[17px] shadow-[2px_2px_10px_rgba(0,0,0,0.04)]">
                <summary className={cn('flex cursor-pointer list-none items-center justify-between gap-4 rounded-[7px] text-black outline-none focus-visible:ring-2 focus-visible:ring-lp-blue-400', TYPE.label)}>
                  {item.q}
                  <span aria-hidden className="text-lp-blue-500 transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className={cn('mt-4 border-t border-lp-gray-300 pt-4 text-pretty text-lp-gray-700', TYPE.body)}>{item.a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="px-5 pb-[70px] tablet:px-[50px] tablet:pb-[100px] desktop:px-[70px]">
        <Reveal className="mx-auto flex max-w-[1060px] flex-col items-center gap-5 rounded-[15px] bg-lp-blue-50 px-6 py-12 text-center">
          <h2 className={cn('max-w-[560px] text-balance text-black', TYPE.title)}>Start hiring with {BRAND}</h2>
          <p className={cn('max-w-[480px] text-lp-gray-700', TYPE.body)}>Set up your first job in minutes. Every plan includes unlimited jobs, candidates and team members.</p>
          <GradientButton href="/sign-up">Get Started</GradientButton>
        </Reveal>
      </section>
    </>
  );
}
