import { route } from '@/server/api';
import { analyticsController } from '@/server/controllers/analytics.controller';
import { cohortComparisonQuerySchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace', guards: ['subscription'], query: cohortComparisonQuerySchema }, analyticsController.getCohortComparison);
