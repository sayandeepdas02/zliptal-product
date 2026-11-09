import { role, route } from '@/server/api';
import { labelController } from '@/server/controllers/label.controller';
import { updateLabelSchema } from '@/lib/shared';

export const DELETE = route({ auth: 'workspace', guards: ['subscription', role('recruiter')] }, labelController.remove);
export const PATCH = route({ auth: 'workspace', guards: ['subscription', role('recruiter')], body: updateLabelSchema }, labelController.update);
