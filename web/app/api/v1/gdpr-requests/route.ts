import { role, route } from '@/server/api';
import { gdprController } from '@/server/controllers/gdpr.controller';

export const GET = route({ auth: 'workspace', guards: [role('admin'), 'subscription'] }, gdprController.list);
