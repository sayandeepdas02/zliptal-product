import { role, route } from '@/server/api';
import { formController } from '@/server/controllers/form.controller';
import { upsertFormSchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace', guards: ['subscription', 'jobAccess'] }, formController.get);
export const PATCH = route({ auth: 'workspace', guards: ['subscription', 'jobAccess', role('recruiter')], body: upsertFormSchema }, formController.update);
