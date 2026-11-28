import { OG_SIZE, OGLayout, ogImage } from '@/lib/og-image';

export const runtime = 'nodejs';
export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Zliptal integrations';

export default function OpengraphImage() {
  return ogImage(<OGLayout headline="Zliptal integrations" subtitle="Email, webhooks, embeds and more, plus what’s coming next." />);
}
