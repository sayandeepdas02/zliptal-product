import { withSentryConfig } from '@sentry/nextjs';

/** Files lib/og-image.tsx reads at runtime. */
const OG_ASSETS = ['./assets/og-fonts/*.woff', './public/og/sky.jpg', './public/logo-mark.png'];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Crawlers that get <title>, canonical and meta robots inside <head> in the first response,
  // instead of streamed into <body> after a dynamic page's data loads. Next's default list leaves
  // out Googlebot (Google ignores a canonical outside <head>) and the AI crawlers, most of which
  // don't run JavaScript. Setting this replaces the default, so the default is kept as the start.
  htmlLimitedBots:
    /[\w-]+-Google|Google-[\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight|Googlebot|GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-SearchBot|Claude-User|anthropic-ai|PerplexityBot|Perplexity-User|DuckAssistBot|MistralAI-User|Amazonbot|CCBot|meta-externalagent|cohere-ai/i,
  eslint: { ignoreDuringBuilds: true },
  // The API runs inside this app, so server-only packages stay external instead of being bundled.
  // (pdf-parse and mammoth read files / use dynamic requires that break when bundled.)
  serverExternalPackages: ['mongoose', 'pino', 'pdf-parse', 'mammoth', '@aws-sdk/client-s3', '@aws-sdk/s3-request-presigner', '@clerk/backend', 'dodopayments', 'posthog-node'],
  // Uptime checks and the old API's health URL.
  async rewrites() {
    return [{ source: '/health', destination: '/api/health' }];
  },
  // The share images rendered per request (careers pages, job apply pages) read their
  // fonts and artwork from disk (lib/og-image.tsx). File tracing can't follow those
  // computed paths, so without this they're missing from the serverless function and the
  // image 500s. The static share images are rendered at build time and don't need it.
  outputFileTracingIncludes: {
    // The sitemap is rendered per request (it fetches careers pages and jobs), and reads the
    // blog and knowledge-base markdown from disk. Without this the files aren't in the function and it lists no posts or guides.
    '/sitemap.xml': ['./content/blog/**/*', './content/kb/**/*'],
    '/[careersSlug]/careers/opengraph-image': OG_ASSETS,
    '/apply/[workspaceSlug]/[jobSlug]/opengraph-image': OG_ASSETS,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Billing moved onto the pricing page. Keeps old links, bookmarks and in-flight
      // checkout returns working (the query string, e.g. ?checkout=success, carries over).
      { source: '/app/settings/billing', destination: '/app/pricing', permanent: false },
      // The first brief's spelling of the sourcing feature page.
      { source: '/features/soucing-talent-and-outbound', destination: '/features/sourcing-talent-and-outbound', permanent: true },
    ];
  },
};

const finalConfig = process.env.NEXT_PUBLIC_SENTRY_DSN
  ? withSentryConfig(nextConfig, {
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
      silent: !process.env.CI,
      widenClientFileUpload: true,
      hideSourceMaps: true,
      disableLogger: true,
    })
  : nextConfig;

export default finalConfig;
