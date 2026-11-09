import { route } from '@/server/api';
import { notificationController } from '@/server/controllers/notification.controller';

export const PATCH = route({ auth: 'workspace', guards: ['subscription'] }, notificationController.markRead);
