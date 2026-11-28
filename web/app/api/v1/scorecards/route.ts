import { role, route } from '@/server/api';
import { interviewController } from '@/server/controllers/interview.controller';
import { createScorecardSchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace', guards: ['subscription'] }, interviewController.listScorecards);
export const POST = route({ auth: 'workspace', guards: ['subscription', role('recruiter')], body: createScorecardSchema }, interviewController.createScorecard);
