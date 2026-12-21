import { limit, route } from '@/server/api';
import { apiKeyController } from '@/server/controllers/api-key.controller';
import { deviceLookupQuerySchema } from '@/lib/shared';

export const GET = route({ auth: 'user', guards: [limit('deviceApprove')], query: deviceLookupQuerySchema }, apiKeyController.deviceLookup);
