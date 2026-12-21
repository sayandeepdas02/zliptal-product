import { limit, route } from '@/server/api';
import { apiKeyController } from '@/server/controllers/api-key.controller';
import { deviceApproveSchema } from '@/lib/shared';

export const POST = route({ auth: 'user', guards: [limit('deviceApprove')], body: deviceApproveSchema }, apiKeyController.deviceApprove);
