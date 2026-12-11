import { OG_SIZE, OGLayout, ogImage } from '@/lib/og-image';

export const runtime = 'nodejs';
export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Zliptal knowledge base';

export default function OpengraphImage() {
  return ogImage(<OGLayout headline="Zliptal knowledge base" subtitle="Step-by-step guides for setting up and running your hiring." />);
}
