import { OG_SIZE, OGLayout, ogImage } from '@/lib/og-image';

export const runtime = 'nodejs';
export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'The Zliptal blog: insights on hiring AI talent';

export default function OpengraphImage() {
  return ogImage(<OGLayout headline="ATS guides and hiring comparisons" subtitle="Recruiting software guides, comparisons and alternatives from the Zliptal blog." />);
}
