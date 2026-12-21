import { route } from '@/server/api';
import { apiKeyController } from '@/server/controllers/api-key.controller';
import { deviceTokenRequestSchema } from '@/lib/shared';

/** Public: the CLI polls with its secret device code until the user approves in the browser. */
export const POST = route({ auth: 'public', body: deviceTokenRequestSchema }, apiKeyController.deviceToken);
