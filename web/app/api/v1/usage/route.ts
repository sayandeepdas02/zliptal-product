import { route } from '@/server/api';
import { apiKeyController } from '@/server/controllers/api-key.controller';

/** Credit balance, plan, and (for an API key) its scopes and spend today. Free. */
export const GET = route({ auth: 'workspace', apiKey: 'read' }, apiKeyController.usage);
