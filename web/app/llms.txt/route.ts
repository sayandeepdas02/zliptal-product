import { llmsTxt } from '@/lib/llms';

/** Built once at build time (not per request), so the blog's markdown is read here and never at runtime. */
export const dynamic = 'force-static';

/** /llms.txt: a short map of the site for AI assistants (llmstxt.org). The long form is /llms-full.txt. */
export function GET() {
  return new Response(llmsTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
