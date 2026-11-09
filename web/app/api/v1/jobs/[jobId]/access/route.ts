import { role, route } from '@/server/api';
import { jobController } from '@/server/controllers/job.controller';
import { updateJobAccessSchema } from '@/lib/shared';

export const PUT = route({ auth: 'workspace', guards: ['subscription', 'jobAccess', role('recruiter')], body: updateJobAccessSchema }, jobController.updateAccess);
