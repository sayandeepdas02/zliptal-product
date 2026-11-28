import { role, route } from '@/server/api';
import { interviewController } from '@/server/controllers/interview.controller';
import { updateInterviewSchema } from '@/lib/shared';

export const PATCH = route({ auth: 'workspace', guards: ['subscription', role('recruiter')], body: updateInterviewSchema }, interviewController.update);
