import { route } from '@/server/api';
import { apiKeyController } from '@/server/controllers/api-key.controller';
import { deviceDenySchema } from '@/lib/shared';

export const POST = route({ auth: 'user', body: deviceDenySchema }, apiKeyController.deviceDeny);
