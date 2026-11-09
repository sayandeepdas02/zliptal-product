import { role, route } from '@/server/api';
import { careersController } from '@/server/controllers/careers.controller';
import { updateCareersSchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace', guards: ['subscription'] }, careersController.get);
export const PUT = route({ auth: 'workspace', guards: ['subscription', role('recruiter')], body: updateCareersSchema }, careersController.update);
