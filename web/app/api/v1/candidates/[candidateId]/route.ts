import { route } from '@/server/api';
import { candidateController } from '@/server/controllers/candidate.controller';

export const GET = route({ auth: 'workspace', apiKey: 'read', guards: ['subscription'] }, candidateController.getProfile);
