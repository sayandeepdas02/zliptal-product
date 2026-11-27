import { OG_SIZE, OGLayout, ogImage } from '@/lib/og-image';

export const runtime = 'nodejs';
export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Careers at Zliptal';

export default function OpengraphImage() {
  return ogImage(<OGLayout headline="Careers at Zliptal" subtitle="Our careers page runs on Zliptal itself. See whether we’re hiring." />);
}
