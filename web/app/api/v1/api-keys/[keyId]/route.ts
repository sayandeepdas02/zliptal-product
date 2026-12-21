import { route } from '@/server/api';
import { apiKeyController } from '@/server/controllers/api-key.controller';

export const DELETE = route({ auth: 'workspace' }, apiKeyController.revoke);
