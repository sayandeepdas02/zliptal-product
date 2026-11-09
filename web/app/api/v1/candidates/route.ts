import { route } from '@/server/api';
import { candidateController } from '@/server/controllers/candidate.controller';
import { candidateListQuerySchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace', guards: ['subscription'], query: candidateListQuerySchema }, candidateController.list);
