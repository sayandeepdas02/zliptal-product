import { role, route } from '@/server/api';
import { apiKeyController } from '@/server/controllers/api-key.controller';
import { sourcingEstimateInputSchema } from '@/lib/shared';

/** Free: what the next sourcing page could cost and whether this account can run it. Never calls the provider. */
export const POST = route({ auth: 'workspace', apiKey: 'read', guards: [role('recruiter')], body: sourcingEstimateInputSchema }, apiKeyController.estimate);
