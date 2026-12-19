import type { MetadataRoute } from 'next';
import { publicConfig } from '@/lib/config';

/**
 * AI crawlers named on purpose, grouped by what each one is for. All of them are welcome:
 * being cited by AI search and answer engines is how buyers find us. Every name here is a
 * user agent its operator documents.
 */
const AI_CRAWLERS = [
  // Search indexes behind AI answers.
  'OAI-SearchBot', // ChatGPT search
  'Claude-SearchBot', // Claude's search
  'PerplexityBot', // Perplexity's index
  'DuckAssistBot', // DuckDuckGo's AI answers
  // Fetches a person triggers by asking an assistant about a page.
  'ChatGPT-User',
  'Claude-User',
  'Perplexity-User',
  'MistralAI-User',
  // Model training.
  'GPTBot',
  'ClaudeBot',
  // Controls, not crawlers: whether Google's Gemini and Apple Intelligence may use pages fetched by
  // Googlebot and Applebot. Neither affects Google Search or Apple's search indexing.
  'Google-Extended',
  'Applebot-Extended',
];

export default function robots(): MetadataRoute.Robots {
  // Preview and development deployments must never be indexed: they'd compete with the real site.
  // (Vercel also sends X-Robots-Tag: noindex on preview URLs; this covers the robots.txt side.)
  // DEPLOY_ENV is the Cloudflare equivalent of VERCEL_ENV: set it to 'production' only on the live Worker.
  const deployEnv = process.env.VERCEL_ENV ?? process.env.DEPLOY_ENV;
  if (deployEnv && deployEnv !== 'production') {
    return { rules: [{ userAgent: '*', disallow: '/' }] };
  }

  // A bare '/app' would also match /apply/... (public job pages) and /apple-icon.png, so the
  // dashboard is matched as '/app/' plus the exact '/app' path. /api/ is JSON for the app itself,
  // never a page; robots.txt isn't access control, the API authenticates every request anyway.
  // /sign-in and /sign-up stay crawlable on purpose: they carry a noindex meta tag, and Google has
  // to crawl a URL to see it (a disallowed URL can still be indexed from links, with no snippet).
  const disallow = ['/app/', '/app$', '/onboarding', '/api/'];
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow },
      // A crawler with its own group ignores the `*` group, so each repeats the disallow list.
      { userAgent: AI_CRAWLERS, allow: '/', disallow },
    ],
    sitemap: `${publicConfig.appUrl}/sitemap.xml`,
  };
}
