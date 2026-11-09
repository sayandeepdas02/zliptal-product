import { role, route } from '@/server/api';
import { jobController } from '@/server/controllers/job.controller';
import { upsertPipelineStagesSchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace', guards: ['subscription', 'jobAccess'] }, jobController.getStages);
export const PUT = route({ auth: 'workspace', guards: ['subscription', 'jobAccess', role('recruiter')], body: upsertPipelineStagesSchema }, jobController.updateStages);
