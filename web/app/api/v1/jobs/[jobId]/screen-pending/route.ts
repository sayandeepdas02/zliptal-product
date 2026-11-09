import { limit, role, route } from '@/server/api';
import { jobController } from '@/server/controllers/job.controller';

export const GET = route({ auth: 'workspace', guards: ['subscription', 'jobAccess'] }, jobController.screenPendingCount);
export const POST = route({ auth: 'workspace', guards: ['subscription', 'jobAccess', role('recruiter'), limit('ai')] }, jobController.screenPending);
