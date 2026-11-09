import { role, route } from '@/server/api';
import { labelController } from '@/server/controllers/label.controller';
import { setApplicationLabelsSchema } from '@/lib/shared';

export const PUT = route({ auth: 'workspace', guards: ['subscription', 'applicationAccess', role('recruiter')], body: setApplicationLabelsSchema }, labelController.setApplicationLabels);
