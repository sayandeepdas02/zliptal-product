import { limit, route } from '@/server/api';
import { apiKeyController } from '@/server/controllers/api-key.controller';
import { deviceCodeRequestSchema } from '@/lib/shared';

/** Public: the CLI asks for a device code before anyone has logged in. */
export const POST = route({ auth: 'public', guards: [limit('deviceCode')], body: deviceCodeRequestSchema }, apiKeyController.deviceCode);
