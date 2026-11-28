import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getAllArticles, getArticle, getRelatedArticles } from '@/lib/kb';
import { formatPostDate } from '@/lib/blog-types';
import { SCHEMA_IDS, jsonLdScript, publicPageMetadata, toPlainDescription } from '@/lib/seo';
import { publicConfig } from '@/lib/config';
import { CONTACT } from '@/lib/contact';
import { BRAND } from '@/components/marketing/landing/content';
import { Appear } from '@/components/marketing/landing/motion';
import { GridBackdrop, Pill, TYPE } from '@/components/marketing/landing/primitives';
import { articleInter } from '@/components/marketing/blog/article-font';
import { Prose } from '@/components/marketing/blog/prose';
import { TocMinimap } from '@/components/marketing/blog/toc-minimap';
import { ArticleToc, KeyTakeaways } from '@/components/marketing/blog/article-aside';

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllArticles().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return publicPageMetadata({
    title: article.title,
    description: toPlainDescription(article.description),
    path: `/knowledge-base/${article.slug}`,
    ownImage: true,
    siteName: BRAND,
  });
}

export default async function KnowledgeBaseArticlePage({ params }: Params) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const site = publicConfig.appUrl;
  const url = `${site}/knowledge-base/${article.slug}`;
  const related = getRelatedArticles(article.slug);
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'TechArticle',
      '@id': `${url}#article`,
      headline: article.title,
      description: toPlainDescription(article.description),
      url,
      mainEntityOfPage: url,
      dateModified: article.updated || undefined,
      publisher: { '@id': SCHEMA_IDS.organization },
      articleSection: article.category,
      inLanguage: 'en',
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: site },
        { '@type': 'ListItem', position: 2, name: 'Knowledge base', item: `${site}/knowledge-base` },
        { '@type': 'ListItem', position: 3, name: article.title, item: url },
      ],
    },
  ];
  if (article.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: article.faqs.map(({ question, answer }) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })),
    });
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript({ '@graph': graph }) }} />
      <article className={articleInter.variable}>
        <header className="relative px-5 pb-[50px] pt-[140px] tablet:px-[50px] tablet:pb-[60px] tablet:pt-[200px] desktop:px-[70px]">
          <GridBackdrop />
          <Appear className="relative mx-auto flex max-w-[760px] flex-col items-center text-center">
            <Link href="/knowledge-base" className={cn('group inline-flex items-center gap-1.5 rounded-sm text-lp-gray-600 outline-none transition-colors hover:text-black focus-visible:ring-2 focus-visible:ring-lp-blue-400', TYPE.nav)}>
              <ArrowLeft aria-hidden className="size-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
              Knowledge base
            </Link>
            <Pill className="mt-6">{article.category}</Pill>
            <h1 className={cn('mt-2.5 text-balance text-black', TYPE.h2)}>{article.title}</h1>
            <p className={cn('mt-5 max-w-[620px] text-balance text-lp-gray-700', TYPE.body)}>{article.description}</p>
            <p className="mt-6 font-inter text-[14px] leading-5 text-lp-gray-500">
              {article.updated && <>Updated <time dateTime={article.updated}>{formatPostDate(article.updated)}</time> · </>}
              {article.readingTime} min read
            </p>
          </Appear>
        </header>
        <div className="relative px-5 pb-[70px] tablet:px-[50px] tablet:pb-[100px] desktop:px-[70px]">
          <TocMinimap headings={article.headings} />
          <div className="mx-auto max-w-[680px] pt-[50px]">
            <KeyTakeaways items={article.takeaways} />
            <ArticleToc headings={article.headings} />
            <Prose content={article.content} />
            <p className="mt-12 rounded-[15px] bg-lp-blue-50 px-6 py-5 font-inter text-[15px] leading-[24px] text-lp-gray-800">
              Still stuck? Email <a className="text-lp-blue-500 underline underline-offset-[3px]" href={`mailto:${CONTACT.support}`}>{CONTACT.support}</a> and we’ll help.
            </p>
          </div>
        </div>
      </article>
      {related.length > 0 && (
        <section aria-labelledby="related" className="bg-lp-gray-50 px-5 py-[60px] tablet:px-[50px] desktop:px-[70px]">
          <div className="mx-auto max-w-[900px]">
            <h2 id="related" className={cn('text-black', TYPE.h2)}>Related guides</h2>
            <ul className="mt-6 grid gap-3 tablet:grid-cols-3">
              {related.map((a) => (
                <li key={a.slug}>
                  <Link href={`/knowledge-base/${a.slug}`} className="block h-full rounded-[15px] bg-white p-5 font-semibold text-black shadow-[2px_2px_10px_rgba(0,0,0,0.04)] outline-none focus-visible:ring-2 focus-visible:ring-lp-blue-400">
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
