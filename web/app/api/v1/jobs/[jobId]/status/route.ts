import { role, route } from '@/server/api';
import { jobController } from '@/server/controllers/job.controller';
import { jobStatusSchema } from '@/lib/shared';

export const POST = route({ auth: 'workspace', guards: ['subscription', 'jobAccess', role('recruiter')], body: jobStatusSchema }, jobController.setStatus);
