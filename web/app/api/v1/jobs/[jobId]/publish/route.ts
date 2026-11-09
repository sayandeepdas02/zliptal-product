import { role, route } from '@/server/api';
import { jobController } from '@/server/controllers/job.controller';

export const POST = route({ auth: 'workspace', guards: ['subscription', 'jobAccess', role('recruiter')] }, jobController.publish);
