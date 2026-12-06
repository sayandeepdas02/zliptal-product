import { OG_SIZE, OGLayout, ogImage } from '@/lib/og-image';

export const runtime = 'nodejs';
export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'About Zliptal: the simplest ATS, built for lean teams';

export default function OpengraphImage() {
  return ogImage(<OGLayout headline="The simplest ATS, built for lean teams" subtitle="Zliptal is the simplest ATS for lean teams and founders hiring their first people." />);
}
