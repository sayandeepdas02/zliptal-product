import { getAllArticles, getArticle } from '@/lib/kb';
import { OG_SIZE, OGPostLayout, ogImage } from '@/lib/og-image';

export const runtime = 'nodejs';
export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'A guide from the Zliptal knowledge base';

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return getAllArticles().map(({ slug }) => ({ slug }));
}

export default async function OpengraphImage({ params }: { params: Params }) {
  const { slug } = await params;
  const article = getArticle(slug);
  return ogImage(<OGPostLayout category={article?.category ?? 'Knowledge base'} title={article?.title ?? 'Zliptal knowledge base'} byline={article ? `${article.readingTime} min read` : 'Guides for Zliptal'} />);
}
