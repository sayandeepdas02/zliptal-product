import { plan, role, route } from '@/server/api';
import { gdprController } from '@/server/controllers/gdpr.controller';
import { createGdprRequestSchema } from '@/lib/shared';

export const POST = route({ auth: 'workspace', guards: ['subscription', role('admin'), plan('GDPR_TOOLS')], body: createGdprRequestSchema }, gdprController.create);
