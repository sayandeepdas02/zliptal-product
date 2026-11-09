import { route } from '@/server/api';
import { calendarIntegrationController } from '@/server/controllers/calendar-integration.controller';

export const DELETE = route({ auth: 'workspace', guards: ['subscription'] }, calendarIntegrationController.disconnect);
