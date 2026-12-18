import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { publicPageMetadata } from '@/lib/seo';
import { BRAND } from '@/components/marketing/landing/content';
import { GROUP_META, getPage, pagePath, pagesIn } from '@/components/marketing/pages/data';
import { MarketingPage } from '@/components/marketing/pages/page-template';

export function generateStaticParams() {
  return pagesIn('features').map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = getPage('features', slug);
  if (!page) return {};
  return publicPageMetadata({ title: page.metaTitle, description: page.metaDescription, path: pagePath(page), siteName: BRAND });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // Capitalised spellings (/use-cases/Sales) go to the lowercase URL.
  if (slug !== slug.toLowerCase()) permanentRedirect(`${GROUP_META['features'].basePath}/${slug.toLowerCase()}`);
  const page = getPage('features', slug);
  if (!page) notFound();
  return <MarketingPage page={page} />;
}
