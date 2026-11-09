import type { HandlerContext } from '../api';
import { notificationService } from '../services/notification.service';

export const notificationController = {
  list: async (c: HandlerContext) => notificationService.list(c.auth.workspaceId!, c.auth.user.id),

  markRead: async (c: HandlerContext) => {
    await notificationService.markRead(c.auth.workspaceId!, c.auth.user.id, c.params.id);
    return { ok: true };
  },

  markAllRead: async (c: HandlerContext) => {
    await notificationService.markAllRead(c.auth.workspaceId!, c.auth.user.id);
    return { ok: true };
  },
};
