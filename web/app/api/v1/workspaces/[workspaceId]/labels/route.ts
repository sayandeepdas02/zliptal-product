import { role, route } from '@/server/api';
import { labelController } from '@/server/controllers/label.controller';
import { createLabelSchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace', guards: ['subscription'] }, labelController.list);
export const POST = route({ auth: 'workspace', guards: ['subscription', role('recruiter')], body: createLabelSchema }, labelController.create);
