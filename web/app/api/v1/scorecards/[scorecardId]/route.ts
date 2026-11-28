import { role, route } from '@/server/api';
import { interviewController } from '@/server/controllers/interview.controller';
import { updateScorecardSchema } from '@/lib/shared';

export const PATCH = route({ auth: 'workspace', guards: ['subscription', role('recruiter')], body: updateScorecardSchema }, interviewController.updateScorecard);
export const DELETE = route({ auth: 'workspace', guards: ['subscription', role('recruiter')] }, interviewController.removeScorecard);
