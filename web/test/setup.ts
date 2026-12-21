// Runs before any test module is evaluated (so config/env reads these).
(process.env as Record<string, string>).NODE_ENV = 'test';
process.env.MOCK_EXTERNAL_SERVICES = 'true';
process.env.AUTH_ALLOW_TEST_TOKENS = 'true';
process.env.AUTH_TEST_TOKEN_SECRET = 'test-secret';
process.env.FEATURE_ADVANCED_ANALYTICS = 'true';
process.env.FEATURE_BULK_IMPORT = 'true';
process.env.FEATURE_GDPR_TOOLS = 'true';
process.env.FEATURE_OUTBOUND_WEBHOOKS = 'true';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/zliptal_test';
process.env.INBOUND_EMAIL_SECRET = 'test-inbound-secret';
process.env.CRON_SECRET = 'test-cron-secret';
process.env.SOURCING_STARTER_GRANT_CREDITS = '38';
process.env.CLERK_WEBHOOK_SECRET = 'whsec_' + Buffer.from('test-clerk-webhook-signing-secret').toString('base64');
process.env.INBOUND_EMAIL_DOMAIN = 'reply.test.zliptal.dev';

import { vi } from 'vitest';

// Next's `after()` only works inside a request scope; in tests run the callback straight away.
vi.mock('next/server', async (importOriginal) => {
  const actual = await importOriginal<typeof import('next/server')>();
  return { ...actual, after: (fn: () => unknown) => void Promise.resolve().then(fn) };
});
