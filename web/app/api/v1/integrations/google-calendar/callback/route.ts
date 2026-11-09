import { route } from '@/server/api';
import { calendarIntegrationController } from '@/server/controllers/calendar-integration.controller';

export const GET = route({}, calendarIntegrationController.callback);
