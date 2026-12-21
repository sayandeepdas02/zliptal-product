/**
 * The deployment's environment contract, shared by cloudflare.config.ts, scripts/cf-deploy.ts and
 * the deploy workflow. Workers expose only declared bindings on process.env, so a variable that is
 * not listed here is silently undefined in production. `npm run cf:check` fails when this list,
 * server/config/env.ts or .github/workflows/deploy-cloudflare.yml drift apart.
 */

/** Credentials and signing keys. Stored as encrypted Worker secrets; a deploy fails without the required ones. */
export const REQUIRED_SECRETS = [
  'MONGODB_URI',
  'CRON_SECRET',
  'CAREERS_PREVIEW_SECRET',
  'CLERK_SECRET_KEY',
  'CLERK_WEBHOOK_SECRET',
  'AI_API_KEY',
  'RESEND_API_KEY',
  'DODO_API_KEY',
  'DODO_WEBHOOK_SECRET',
  'STORAGE_ACCESS_KEY',
  'STORAGE_SECRET_KEY',
] as const;

/** Integrations that can be switched off: declared (and uploaded) only when a value is supplied. */
export const OPTIONAL_SECRETS = ['INBOUND_EMAIL_SECRET', 'MONID_API_KEY', 'GOOGLE_CLIENT_SECRET'] as const;

/** Non-secret settings, stored as plain Worker variables (visible in the dashboard). Required: the app is wrong without them. */
export const REQUIRED_SETTINGS = ['PUBLIC_APP_URL', 'DEPLOY_ENV', 'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY'] as const;

/** Non-secret settings with defaults in server/config/env.ts: declared only when a value is supplied. */
export const OPTIONAL_SETTINGS = [
  'APP_NAME',
  'AI_PROVIDER',
  'AI_MODEL',
  'AI_MODEL_FAST',
  'EMAIL_FROM',
  'INBOUND_EMAIL_DOMAIN',
  'DODO_ENVIRONMENT',
  'DODO_PRO_PRODUCT_ID',
  'DODO_PRO_PRODUCT_ID_ANNUAL',
  'DODO_MAX_PRODUCT_ID',
  'DODO_MAX_PRODUCT_ID_ANNUAL',
  'DODO_LIFETIME_PRODUCT_ID',
  'DODO_CREDITS_250_PRODUCT_ID',
  'DODO_CREDITS_500_PRODUCT_ID',
  'DODO_CREDITS_1000_PRODUCT_ID',
  'STORAGE_ENDPOINT',
  'STORAGE_REGION',
  'STORAGE_BUCKET',
  'STORAGE_PUBLIC_BUCKET',
  'STORAGE_PUBLIC_URL',
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CALENDAR_REDIRECT_URI',
  'MONID_MAX_RESULTS',
  'SENTRY_DSN',
  'SENTRY_ENVIRONMENT',
  'SENTRY_RELEASE',
  'POSTHOG_KEY',
  'POSTHOG_HOST',
  'FEATURE_ADVANCED_ANALYTICS',
  'FEATURE_AV_SCANNING',
  'FEATURE_OUTBOUND_WEBHOOKS',
  'FEATURE_GDPR_TOOLS',
  'FEATURE_OFFER_MANAGEMENT',
  'FEATURE_BULK_IMPORT',
  'FEATURE_TALENT_SOURCING',
  'FEATURE_REFERRALS',
  'WORKER_MAX_ATTEMPTS',
  'SOURCING_STARTER_GRANT_CREDITS',
  'API_KEY_RATE_LIMIT_PER_MIN',
  'CLERK_PUBLISHABLE_KEY',
  // Staging only: never set these on production (cf-deploy refuses).
  'MOCK_EXTERNAL_SERVICES',
  'AUTH_ALLOW_TEST_TOKENS',
] as const;

/** Browser-visible values baked into the client bundle by the build (so they are build env, not Worker bindings). */
export const BUILD_PUBLIC = [
  'NEXT_PUBLIC_APP_URL',
  'NEXT_PUBLIC_APP_NAME',
  'NEXT_PUBLIC_CLERK_SIGN_IN_URL',
  'NEXT_PUBLIC_CLERK_SIGN_UP_URL',
  'NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL',
  'NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL',
  'NEXT_PUBLIC_AUTH_ALLOW_TEST_TOKENS',
  'NEXT_PUBLIC_POSTHOG_KEY',
  'NEXT_PUBLIC_POSTHOG_HOST',
  'NEXT_PUBLIC_SENTRY_DSN',
  'NEXT_PUBLIC_SENTRY_ENVIRONMENT',
  'NEXT_PUBLIC_SENTRY_RELEASE',
] as const;

/** Deploy-time knobs (not bindings). */
export const DEPLOY_VARS = ['CF_WORKER_NAME', 'CF_PLACEMENT_REGION', 'CF_BASE_URL', 'CF_DOMAINS'] as const;

export const ALL_SECRETS: readonly string[] = [...REQUIRED_SECRETS, ...OPTIONAL_SECRETS];
export const ALL_SETTINGS: readonly string[] = [...REQUIRED_SETTINGS, ...OPTIONAL_SETTINGS];
