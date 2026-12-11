import type { Metadata } from 'next';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { publicConfig } from '@/lib/config';
import { COMPANY_CAREERS_SLUG } from '@/lib/founder';
import { fetchPublicCareersJobs } from '@/lib/public-api';
import { SCHEMA_IDS, jsonLdScript, publicPageMetadata } from '@/lib/seo';
import { Appear } from '@/components/marketing/landing/motion';
import { GradientButton, GridBackdrop, Pill, TYPE } from '@/components/marketing/landing/primitives';
import { CONTACT } from '@/lib/contact';
import { BRAND } from '@/components/marketing/landing/content';
import { articleInter } from '@/components/marketing/blog/article-font';

const description = `${BRAND} isn’t hiring right now. This page is our own careers page, built with ${BRAND}, and it shows any openings the moment we post them.`;

export const metadata: Metadata = publicPageMetadata({
  title: 'Careers: we’re not hiring right now',
  description,
  path: '/careers',
  ownImage: true,
  siteName: BRAND,
});

const VALUES = [
  { title: 'Small on purpose', line: 'A tiny team that ships weekly and talks to customers directly.' },
  { title: 'Our own product', line: 'We run our hiring on Zliptal, so every rough edge gets fixed fast.' },
  { title: 'Simple over clever', line: 'We’d rather remove a step than add a setting.' },
];

const linkClass =
  'rounded-sm text-lp-blue-500 underline decoration-lp-blue-500/30 underline-offset-[3px] outline-none transition-colors hover:text-lp-blue-600 hover:decoration-lp-blue-600 focus-visible:ring-2 focus-visible:ring-lp-blue-400';

/** Careers page. Reads Zliptal's own workspace board; with no openings (or no board yet) it says plainly we're not hiring. */
export default async function CareersPage() {
  const board = COMPANY_CAREERS_SLUG ? await fetchPublicCareersJobs(COMPANY_CAREERS_SLUG) : null;
  const openings = board?.openings ?? [];
  const hiring = openings.length > 0;
  const boardPath = `/${COMPANY_CAREERS_SLUG}/careers`;

  const jsonLd = {
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${publicConfig.appUrl}/careers#webpage`,
        name: `Careers at ${BRAND}`,
        url: `${publicConfig.appUrl}/careers`,
        description,
        isPartOf: { '@id': SCHEMA_IDS.website },
        about: { '@id': SCHEMA_IDS.organization },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: publicConfig.appUrl },
          { '@type': 'ListItem', position: 2, name: 'Careers', item: `${publicConfig.appUrl}/careers` },
        ],
      },
    ],
  };

  return (
    <article className={articleInter.variable}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      <header className="relative px-5 pb-[50px] pt-[140px] tablet:px-[50px] tablet:pb-[60px] tablet:pt-[200px] desktop:px-[70px]">
        <GridBackdrop />
        <Appear className="relative mx-auto flex max-w-[760px] flex-col items-center text-center">
          <Pill>Careers</Pill>
          <h1 className={cn('mt-2.5 text-balance text-black', TYPE.h2)}>
            {hiring ? `Open roles at ${BRAND}` : 'We’re not hiring right now'}
          </h1>
          <p className={cn('mt-6 max-w-[560px] text-pretty text-lp-gray-700', TYPE.body)}>
            {hiring
              ? 'Pick a role below to read it and apply.'
              : 'There are no open roles at the moment. When that changes, they’ll appear on this page.'}
          </p>
        </Appear>
      </header>

      <div className="px-5 pb-[70px] tablet:px-[50px] tablet:pb-[100px] desktop:px-[70px]">
        <div className="mx-auto flex max-w-[680px] flex-col gap-12 border-t border-lp-gray-150 pt-[50px] font-inter text-[16px] leading-[26px] text-lp-gray-800">
          {hiring && (
            <section className="flex flex-col gap-3" aria-labelledby="openings">
              <h2 id="openings" className="font-manrope text-[24px] font-semibold leading-8 tracking-[-0.02em] text-black">
                Openings
              </h2>
              <ul className="flex flex-col gap-3">
                {openings.map((job) => (
                  <li key={job.applyPath}>
                    <Link
                      href={job.applyPath}
                      className="flex flex-col gap-1 rounded-[12px] border border-lp-gray-150 px-5 py-4 outline-none transition-colors hover:border-lp-blue-400 focus-visible:ring-2 focus-visible:ring-lp-blue-400"
                    >
                      <span className="font-semibold text-black">{job.title}</span>
                      <span className="text-[14px] text-lp-gray-600">
                        {[job.department, job.location].filter(Boolean).join(' · ')}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="flex flex-col gap-4" aria-labelledby="how-we-work">
            <h2 id="how-we-work" className="font-manrope text-[24px] font-semibold leading-8 tracking-[-0.02em] text-black">
              How we work
            </h2>
            <ul className="flex flex-col gap-3">
              {VALUES.map(({ title, line }) => (
                <li key={title}>
                  <strong className="font-semibold text-black">{title}.</strong> {line}
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-4" aria-labelledby="own-board">
            <h2 id="own-board" className="font-manrope text-[24px] font-semibold leading-8 tracking-[-0.02em] text-black">
              Built with Zliptal
            </h2>
            <p>
              This is our own careers page, hosted on {BRAND}.
              {board && (
                <>
                  {' '}You can see the{' '}
                  <Link href={boardPath} className={linkClass}>
                    hosted careers page
                  </Link>{' '}
                  exactly as a candidate would.
                </>
              )}{' '}
              Set up one for your team in minutes.
            </p>
          </section>

          <section className="flex flex-col gap-5 rounded-[15px] bg-lp-blue-50 px-6 py-7" aria-labelledby="say-hi">
            <h2 id="say-hi" className="font-manrope text-[24px] font-semibold leading-8 tracking-[-0.02em] text-black">
              Still want to say hello?
            </h2>
            <p>
              We don’t have a role for you today, but we’re happy to hear from people who care about hiring software. Write to{' '}
              <a href={`mailto:${CONTACT.careers}`} className={linkClass}>
                {CONTACT.careers}
              </a>
              .
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <GradientButton href="/sign-up">Build your careers page</GradientButton>
            </div>
          </section>
        </div>
      </div>
    </article>
  );
}
