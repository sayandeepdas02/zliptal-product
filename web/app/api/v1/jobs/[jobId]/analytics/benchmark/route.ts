import { plan, route } from '@/server/api';
import { analyticsController } from '@/server/controllers/analytics.controller';

export const GET = route({ auth: 'workspace', guards: ['subscription', 'jobAccess', plan('ADVANCED_ANALYTICS')] }, analyticsController.getFunnelBenchmark);
