import { z } from 'zod';
import { DEFAULT_FEATURE_FLAGS } from '../../lib/shared';
import type { FeatureFlagState } from '../../lib/shared';

/**
 * Environment configuration. Parsed lazily on first access (so `next build`
 * and plain imports never need runtime secrets) and it THROWS on invalid
 * config instead of exiting the process. Next.js loads .env files itself;
 * scripts that run outside Next load dotenv before importing this.
 * Nothing else in the codebase should read process.env directly (spec §88).
 */

const bool = (def: boolean) =>
  z
    .string()
    .optional()
    .transform((v) => (v == null || v === '' ? def : v === 'true' || v === '1'));

const envSchema = z.object({
  APP_NAME: z.string().default('Zliptal AI'),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  /** Public base URL of the app (API and web share one origin): candidate-facing links in emails, mock download links, OAuth redirects. */
  PUBLIC_APP_URL: z.string().default('http://localhost:3000'),

  MONGODB_URI: z.string().default('mongodb://127.0.0.1:27017/zliptal'),

  AUTH_ALLOW_TEST_TOKENS: bool(true),
  AUTH_TEST_TOKEN_SECRET: z.string().default('dev-only-insecure-test-secret'),

  MOCK_EXTERNAL_SERVICES: bool(false),

  AI_PROVIDER: z.enum(['anthropic', 'openai', 'openrouter', 'mock']).default('anthropic'),
  AI_API_KEY: z.string().optional().default(''),
  /** Blank → provider default (Anthropic: claude-sonnet-5; OpenAI: gpt-4o-mini; OpenRouter: deepseek/deepseek-v4.1-flash). */
  AI_MODEL: z.string().optional().default(''),
  /** Cheaper model for high-volume extraction (resume parse, screening, search-prompt parse). Blank → provider default (Anthropic: claude-haiku-4-5; OpenAI/OpenRouter: AI_MODEL). */
  AI_MODEL_FAST: z.string().optional().default(''),

  RESEND_API_KEY: z.string().optional().default(''),
  EMAIL_FROM: z.string().default('Zliptal <noreply@example.com>'),
  /**
   * Domain used for the Reply-To convention on ad-hoc candidate messages
   * (application+<id>@this-domain). Inbound parsing itself is provider-agnostic
   * — see message.service.ts's receiveInbound — configure whichever inbound
   * email vendor you choose to POST at the /webhooks/inbound-email/:secret route.
   */
  INBOUND_EMAIL_DOMAIN: z.string().optional().default(''),
  INBOUND_EMAIL_SECRET: z.string().optional().default(''),

  DODO_API_KEY: z.string().optional().default(''),
  DODO_WEBHOOK_SECRET: z.string().optional().default(''),
  /** Which Dodo host to hit: `test_mode` -> test.dodopayments.com, `live_mode` -> live.dodopayments.com. */
  DODO_ENVIRONMENT: z.enum(['test_mode', 'live_mode']).default('test_mode'),
  /** Dodo product/price id billed for the PRO plan, monthly cycle ($39/mo). */
  DODO_PRO_PRODUCT_ID: z.string().optional().default(''),
  /** Dodo product/price id billed for the PRO plan, annual cycle ($199/yr). */
  DODO_PRO_PRODUCT_ID_ANNUAL: z.string().optional().default(''),
  /** Dodo product/price id billed for the MAX plan, monthly cycle ($59/mo). */
  DODO_MAX_PRODUCT_ID: z.string().optional().default(''),
  /** Dodo product/price id billed for the MAX plan, annual cycle ($299/yr). */
  DODO_MAX_PRODUCT_ID_ANNUAL: z.string().optional().default(''),
  /** One-time Dodo product ids for AI-credit top-up packs (250/$60, 500/$90, 1000/$150). */
  /** One-time Lifetime plan ($399, everything in Max + 10,000 credits). */
  DODO_LIFETIME_PRODUCT_ID: z.string().optional().default(''),
  DODO_CREDITS_250_PRODUCT_ID: z.string().optional().default(''),
  DODO_CREDITS_500_PRODUCT_ID: z.string().optional().default(''),
  DODO_CREDITS_1000_PRODUCT_ID: z.string().optional().default(''),

  STORAGE_ENDPOINT: z.string().optional().default(''),
  STORAGE_REGION: z.string().default('auto'),
  STORAGE_BUCKET: z.string().default('zliptal-uploads'),
  STORAGE_ACCESS_KEY: z.string().optional().default(''),
  STORAGE_SECRET_KEY: z.string().optional().default(''),
  STORAGE_PUBLIC_URL: z.string().optional().default(''),
  /** Optional second bucket for assets that must be publicly readable (logos, careers avatars/covers). Keeps resumes in the private bucket. */
  STORAGE_PUBLIC_BUCKET: z.string().optional().default(''),

  /**
   * Google Calendar OAuth (for the "Schedule interview" feature). Blank ->
   * a realistic mock calendar adapter activates: interviews are recorded
   * internally with a fake meet link, no real Google account is ever touched.
   */
  GOOGLE_CLIENT_ID: z.string().optional().default(''),
  GOOGLE_CLIENT_SECRET: z.string().optional().default(''),
  /** Must exactly match an authorized redirect URI on the Google OAuth client. */
  GOOGLE_CALENDAR_REDIRECT_URI: z.string().optional().default(''),

  /**
   * Monid (Talent Sourcing + compensation). Brokers Apollo (search + email
   * enrichment), PDL (backfill for skills/education/github/personal email),
   * and Levels.fyi (estimated market compensation) under one API key/wallet.
   * Blank -> realistic mock providers activate, so the whole sourcing flow
   * (NL search -> ranked profiles -> lists -> campaigns) and the
   * compensation panel work end to end with zero keys and zero spend.
   * `MONID_MAX_RESULTS` hard-caps how many profiles a single search can ever
   * retrieve, as a spend guardrail (each result costs one Apollo enrich call).
   */
  MONID_API_KEY: z.string().optional().default(''),
  MONID_MAX_RESULTS: z.coerce.number().int().min(1).max(1000).default(200),

  SENTRY_RELEASE: z.string().optional().default(''),
  SENTRY_ENVIRONMENT: z.string().optional().default(''),
  CLERK_SECRET_KEY: z.string().optional().default(''),
  CLERK_PUBLISHABLE_KEY: z.string().optional().default(''),
  CLERK_WEBHOOK_SECRET: z.string().optional().default(''),
  /** Shared secret the Worker's cron sends as `Authorization: Bearer …` to /api/internal/queue/drain. */
  CRON_SECRET: z.string().optional().default(''),

  SENTRY_DSN: z.string().optional().default(''),
  POSTHOG_KEY: z.string().optional().default(''),
  POSTHOG_HOST: z.string().default('https://us.i.posthog.com'),

  FEATURE_ADVANCED_ANALYTICS: bool(DEFAULT_FEATURE_FLAGS.ADVANCED_ANALYTICS),
  FEATURE_AV_SCANNING: bool(DEFAULT_FEATURE_FLAGS.AV_SCANNING),
  FEATURE_OUTBOUND_WEBHOOKS: bool(DEFAULT_FEATURE_FLAGS.OUTBOUND_WEBHOOKS),
  FEATURE_GDPR_TOOLS: bool(DEFAULT_FEATURE_FLAGS.GDPR_TOOLS),
  FEATURE_OFFER_MANAGEMENT: bool(DEFAULT_FEATURE_FLAGS.OFFER_MANAGEMENT),
  FEATURE_BULK_IMPORT: bool(DEFAULT_FEATURE_FLAGS.BULK_IMPORT),
  FEATURE_TALENT_SOURCING: bool(DEFAULT_FEATURE_FLAGS.TALENT_SOURCING),
  FEATURE_REFERRALS: bool(DEFAULT_FEATURE_FLAGS.REFERRALS),

  CAREERS_PREVIEW_SECRET: z.string().optional().default(''),

  /**
   * Credits given once to an account the first time it approves a CLI/MCP login, so it can try sourcing
   * without a paid plan. 0 (default) turns the grant off. 38 is about 25 new profiles.
   */
  SOURCING_STARTER_GRANT_CREDITS: z.coerce.number().int().min(0).max(1000).default(0),
  /** Most API-key requests per minute per key. */
  API_KEY_RATE_LIMIT_PER_MIN: z.coerce.number().int().min(10).max(10000).default(120),

  WORKER_MAX_ATTEMPTS: z.coerce.number().int().default(4),
});

function buildConfig() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Invalid environment configuration:\n${issues}`);
  }
  const e = parsed.data;

  // Strict production checks run at runtime only: `next build` imports route modules with
  // NODE_ENV=production but without the runtime secrets.
  const isBuild = process.env.NEXT_PHASE === 'phase-production-build';
  if (e.NODE_ENV === 'production' && !isBuild) {
    const missing = [
      !process.env.MONGODB_URI && 'MONGODB_URI',
      !e.CLERK_SECRET_KEY && 'CLERK_SECRET_KEY',
      !e.CAREERS_PREVIEW_SECRET && 'CAREERS_PREVIEW_SECRET',
    ].filter(Boolean);
    if (missing.length) throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);
  }

  const features: FeatureFlagState = {
    ADVANCED_ANALYTICS: e.FEATURE_ADVANCED_ANALYTICS,
    AV_SCANNING: e.FEATURE_AV_SCANNING,
    OUTBOUND_WEBHOOKS: e.FEATURE_OUTBOUND_WEBHOOKS,
    GDPR_TOOLS: e.FEATURE_GDPR_TOOLS,
    OFFER_MANAGEMENT: e.FEATURE_OFFER_MANAGEMENT,
    BULK_IMPORT: e.FEATURE_BULK_IMPORT,
    TALENT_SOURCING: e.FEATURE_TALENT_SOURCING,
    REFERRALS: e.FEATURE_REFERRALS,
  };

  return {
    appName: e.APP_NAME,
    nodeEnv: e.NODE_ENV,
    isProd: e.NODE_ENV === 'production',
    isDev: e.NODE_ENV === 'development',
    isTest: e.NODE_ENV === 'test',
    /** The API and the web app share one origin, so this is the app URL. */
    publicApiUrl: e.PUBLIC_APP_URL,
    publicAppUrl: e.PUBLIC_APP_URL,

    mongoUri: e.MONGODB_URI,

    auth: {
      /** Dev/test tokens are never honoured in production, whatever the env says. */
      allowTestTokens: e.AUTH_ALLOW_TEST_TOKENS && e.NODE_ENV !== 'production',
      testTokenSecret: e.AUTH_TEST_TOKEN_SECRET,
      clerkSecretKey: e.CLERK_SECRET_KEY,
      clerkPublishableKey: e.CLERK_PUBLISHABLE_KEY,
      clerkWebhookSecret: e.CLERK_WEBHOOK_SECRET,
    },

    cronSecret: e.CRON_SECRET,

    providers: {
      mockAll: e.MOCK_EXTERNAL_SERVICES,
      ai: { provider: e.AI_PROVIDER, apiKey: e.AI_API_KEY, model: e.AI_MODEL, fastModel: e.AI_MODEL_FAST },
      email: { resendApiKey: e.RESEND_API_KEY, from: e.EMAIL_FROM },
      messaging: { inboundDomain: e.INBOUND_EMAIL_DOMAIN, inboundSecret: e.INBOUND_EMAIL_SECRET },
      billing: {
        apiKey: e.DODO_API_KEY,
        webhookSecret: e.DODO_WEBHOOK_SECRET,
        environment: e.DODO_ENVIRONMENT,
        proProductId: e.DODO_PRO_PRODUCT_ID,
        proProductIdAnnual: e.DODO_PRO_PRODUCT_ID_ANNUAL,
        maxProductId: e.DODO_MAX_PRODUCT_ID,
        maxProductIdAnnual: e.DODO_MAX_PRODUCT_ID_ANNUAL,
        lifetimeProductId: e.DODO_LIFETIME_PRODUCT_ID,
        /** One-time credit-pack product ids, keyed by CREDIT_PACKS id. */
        creditPackProductIds: {
          pack_250: e.DODO_CREDITS_250_PRODUCT_ID,
          pack_500: e.DODO_CREDITS_500_PRODUCT_ID,
          pack_1000: e.DODO_CREDITS_1000_PRODUCT_ID,
        } as Record<string, string>,
      },
      storage: {
        endpoint: e.STORAGE_ENDPOINT,
        region: e.STORAGE_REGION,
        bucket: e.STORAGE_BUCKET,
        accessKey: e.STORAGE_ACCESS_KEY,
        secretKey: e.STORAGE_SECRET_KEY,
        publicUrl: e.STORAGE_PUBLIC_URL,
        publicBucket: e.STORAGE_PUBLIC_BUCKET,
      },
      calendar: {
        clientId: e.GOOGLE_CLIENT_ID,
        clientSecret: e.GOOGLE_CLIENT_SECRET,
        redirectUri: e.GOOGLE_CALENDAR_REDIRECT_URI || `${e.PUBLIC_APP_URL}/api/v1/integrations/google-calendar/callback`,
      },
      /** Virus scanning needs a raw TCP clamd and is not available on Workers; the flag stays off. */
      avScan: { host: '', port: 3310 },
      sourcing: { apiKey: e.MONID_API_KEY, maxResults: e.MONID_MAX_RESULTS },
    },

    careersPreviewSecret: e.CAREERS_PREVIEW_SECRET || 'dev-preview-secret',

    apiAccess: {
      starterGrantCredits: e.SOURCING_STARTER_GRANT_CREDITS,
      keyRateLimitPerMin: e.API_KEY_RATE_LIMIT_PER_MIN,
    },

    observability: {
      sentryDsn: e.SENTRY_DSN,
      sentryRelease: e.SENTRY_RELEASE || undefined,
      sentryEnvironment: e.SENTRY_ENVIRONMENT || undefined,
      posthogKey: e.POSTHOG_KEY,
      posthogHost: e.POSTHOG_HOST,
    },

    features,

    worker: {
      maxAttempts: e.WORKER_MAX_ATTEMPTS,
    },
  } as const;
}

export type AppConfig = ReturnType<typeof buildConfig>;

let cached: AppConfig | undefined;
/** Parses the environment on first call, then returns the cached result. Throws on invalid config. */
export function getConfig(): AppConfig {
  return (cached ??= buildConfig());
}

/** Test helper: forget the cached config so the next access re-reads process.env. */
export function __resetConfig(): void {
  cached = undefined;
}

/** Lazy view of the config: `config.x.y` parses the environment on first access. */
export const config: AppConfig = new Proxy({} as AppConfig, {
  get: (_t, prop) => (getConfig() as Record<string | symbol, unknown>)[prop],
  has: (_t, prop) => prop in getConfig(),
  ownKeys: () => Reflect.ownKeys(getConfig()),
  getOwnPropertyDescriptor: (_t, prop) => ({ enumerable: true, configurable: true, value: (getConfig() as Record<string | symbol, unknown>)[prop] }),
});
