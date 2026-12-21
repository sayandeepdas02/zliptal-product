import { route } from '@/server/api';
import { apiKeyController } from '@/server/controllers/api-key.controller';
import { createApiKeySchema } from '@/lib/shared';

// Browser sessions only: an API key can never list, mint or revoke keys (no `apiKey` option).
// No subscription guard: a key is harmless on its own, and every route it can reach has its own plan and credit checks.
export const GET = route({ auth: 'workspace' }, apiKeyController.list);
export const POST = route({ auth: 'workspace', body: createApiKeySchema }, apiKeyController.create);
