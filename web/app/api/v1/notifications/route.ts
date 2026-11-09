import { route } from '@/server/api';
import { notificationController } from '@/server/controllers/notification.controller';

export const GET = route({ auth: 'workspace', guards: ['subscription'] }, notificationController.list);
