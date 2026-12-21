import { role, route } from '@/server/api';
import { jobController } from '@/server/controllers/job.controller';
import { updateJobSchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace', apiKey: 'read', guards: ['subscription', 'jobAccess'] }, jobController.get);
export const PATCH = route({ auth: 'workspace', guards: ['subscription', 'jobAccess', role('recruiter')], body: updateJobSchema }, jobController.update);
