import { role, route } from '@/server/api';
import { analyticsController } from '@/server/controllers/analytics.controller';

export const GET = route({ auth: 'workspace', guards: [role('admin'), 'subscription'] }, analyticsController.getLeaderboard);
