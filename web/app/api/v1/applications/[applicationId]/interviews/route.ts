import { role, route } from '@/server/api';
import { interviewController } from '@/server/controllers/interview.controller';
import { scheduleInterviewSchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace', guards: ['subscription', 'applicationAccess'] }, interviewController.listForApplication);
export const POST = route({ auth: 'workspace', guards: ['subscription', 'applicationAccess', role('recruiter')], body: scheduleInterviewSchema }, interviewController.schedule);
