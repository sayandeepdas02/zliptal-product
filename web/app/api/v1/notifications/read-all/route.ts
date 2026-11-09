import { route } from '@/server/api';
import { notificationController } from '@/server/controllers/notification.controller';

export const POST = route({ auth: 'workspace', guards: ['subscription'] }, notificationController.markAllRead);
