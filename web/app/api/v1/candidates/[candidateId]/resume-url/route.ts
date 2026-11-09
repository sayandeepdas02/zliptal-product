import { route } from '@/server/api';
import { candidateController } from '@/server/controllers/candidate.controller';

export const GET = route({ auth: 'workspace', guards: ['subscription'] }, candidateController.getResumeUrl);
