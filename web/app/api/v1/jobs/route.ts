import { role, route } from '@/server/api';
import { jobController } from '@/server/controllers/job.controller';
import { createJobSchema, jobListQuerySchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace', apiKey: 'read', guards: ['subscription'], query: jobListQuerySchema }, jobController.list);
export const POST = route({ auth: 'workspace', guards: ['subscription', role('recruiter')], body: createJobSchema }, jobController.create);
