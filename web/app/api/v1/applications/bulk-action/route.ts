import { role, route } from '@/server/api';
import { applicationController } from '@/server/controllers/application.controller';
import { bulkActionSchema } from '@/lib/shared';

export const POST = route({ auth: 'workspace', guards: ['subscription', role('recruiter')], body: bulkActionSchema }, applicationController.bulkAction);
