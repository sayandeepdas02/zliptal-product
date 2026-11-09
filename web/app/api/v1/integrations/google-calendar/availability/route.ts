import { route } from '@/server/api';
import { calendarIntegrationController } from '@/server/controllers/calendar-integration.controller';
import { organizerAvailabilityQuerySchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace', guards: ['subscription'], query: organizerAvailabilityQuerySchema }, calendarIntegrationController.availability);
