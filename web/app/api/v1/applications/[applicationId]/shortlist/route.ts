import { role, route } from '@/server/api';
import { applicationController } from '@/server/controllers/application.controller';

export const POST = route({ auth: 'workspace', guards: ['subscription', 'applicationAccess', role('recruiter')] }, applicationController.shortlist);
