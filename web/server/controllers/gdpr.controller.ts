import type { HandlerContext } from '../api';
import { created } from '../api';
import { gdprService } from '../services/gdpr.service';
import type { CreateGdprRequestInput } from '../../lib/shared';

export const gdprController = {
  create: async (c: HandlerContext) => {
    const request = await gdprService.requestDeletion(
      c.auth.workspaceId!,
      c.params.candidateId,
      c.auth.user.id,
      c.body as CreateGdprRequestInput,
    );
    return created({ id: String(request._id), type: request.type, status: request.status });
  },

  list: async (c: HandlerContext) => {
    const page = Number(c.query.page) || 1;
    const limit = Math.min(Number(c.query.limit) || 20, 100);
    return gdprService.list(c.auth.workspaceId!, { page, limit });
  },

  retry: async (c: HandlerContext) => {
    await gdprService.retry(c.auth.workspaceId!, c.params.requestId, c.auth.user.id);
    return { retried: true };
  },

  exportData: async (c: HandlerContext) => {
    return gdprService.exportData(c.auth.workspaceId!, c.params.candidateId, c.auth.user.id);
  },
};
