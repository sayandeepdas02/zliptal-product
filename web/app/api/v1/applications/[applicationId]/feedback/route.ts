import { route } from '@/server/api';
import { interviewController } from '@/server/controllers/interview.controller';

export const GET = route({ auth: 'workspace', guards: ['subscription', 'applicationAccess'] }, interviewController.feedbackForApplication);
