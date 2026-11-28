import { plan, role, route } from '@/server/api';
import { gdprController } from '@/server/controllers/gdpr.controller';

export const GET = route({ auth: 'workspace', guards: ['subscription', role('admin'), plan('GDPR_TOOLS')] }, gdprController.exportData);
