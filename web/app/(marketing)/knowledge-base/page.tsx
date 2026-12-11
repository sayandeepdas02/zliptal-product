import type { Metadata } from 'next';
import { publicConfig } from '@/lib/config';
import { getAllArticles } from '@/lib/kb';
import { SCHEMA_IDS, jsonLdScript, publicPageMetadata } from '@/lib/seo';
import { cn } from '@/lib/utils';
import { Appear } from '@/components/marketing/landing/motion';
import { GridBackdrop, Pill, TYPE } from '@/components/marketing/landing/primitives';
import { CONTACT } from '@/lib/contact';
import { BRAND } from '@/components/marketing/landing/content';
import { KbBrowser } from '@/components/marketing/kb/search';

const description = `Step-by-step guides for ${BRAND}: set up your team, post jobs, run interviews, source candidates, read analytics and manage your plan.`;

export const metadata: Metadata = publicPageMetadata({
  title: 'Knowledge base: guides for Zliptal',
  description,
  path: '/knowledge-base',
  ownImage: true,
  siteName: BRAND,
});

export default function KnowledgeBasePage() {
  const articles = getAllArticles();
  const jsonLd = {
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${publicConfig.appUrl}/knowledge-base#webpage`,
        name: `${BRAND} knowledge base`,
        url: `${publicConfig.appUrl}/knowledge-base`,
        description,
        isPartOf: { '@id': SCHEMA_IDS.website },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: articles.map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: a.title, url: `${publicConfig.appUrl}/knowledge-base/${a.slug}` })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: publicConfig.appUrl },
          { '@type': 'ListItem', position: 2, name: 'Knowledge base', item: `${publicConfig.appUrl}/knowledge-base` },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      <header className="relative px-5 pb-[40px] pt-[140px] tablet:px-[50px] tablet:pb-[50px] tablet:pt-[200px] desktop:px-[70px]">
        <GridBackdrop />
        <Appear className="relative mx-auto flex max-w-[760px] flex-col items-center text-center">
          <Pill>Knowledge base</Pill>
          <h1 className={cn('mt-2.5 text-balance text-black', TYPE.h2)}>How can we help?</h1>
          <p className={cn('mt-6 max-w-[560px] text-pretty text-lp-gray-700', TYPE.body)}>Short, practical guides for setting up and running {BRAND}.</p>
        </Appear>
      </header>
      <div className="px-5 pb-[70px] tablet:px-[50px] tablet:pb-[100px] desktop:px-[70px]">
        <KbBrowser articles={articles} />
        <p className="mx-auto mt-14 max-w-[900px] text-center text-[15px] text-lp-gray-600">
          Can’t find it? Email <a className="text-lp-blue-500 underline underline-offset-[3px]" href={`mailto:${CONTACT.support}`}>{CONTACT.support}</a>.
        </p>
      </div>
    </>
  );
}
