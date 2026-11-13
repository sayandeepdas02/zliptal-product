import { llmsFullTxt } from '@/lib/llms';

/** Built once at build time, like /llms.txt. */
export const dynamic = 'force-static';

/** /llms-full.txt: /llms.txt with the FAQ answers, plan contents and comparison details inline. */
export function GET() {
  return new Response(llmsFullTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
