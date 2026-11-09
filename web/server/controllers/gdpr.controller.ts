import type { HandlerContext } from '../api';
import { created } from '../api';
import { gdprService } from '../services/gdpr.service';
import { gdprRequestRepository } from '../repositories/gdpr-request.repository';
import type { CreateGdprRequestInput } from '../../lib/shared';

export const gdprController = {
  create: async (c: HandlerContext) => {
    const request = await gdprService.requestDeletion(
      c.auth.workspaceId!,
      c.params.candidateId,
      c.auth.user.id,
      c.body as CreateGdprRequestInput,
    );
    return created(request);
  },

  list: async (c: HandlerContext) => {
    const page = Number(c.query.page) || 1;
    const limit = Math.min(Number(c.query.limit) || 20, 100);
    const result = await gdprRequestRepository.findByWorkspace(c.auth.workspaceId!, { page, limit });
    return (result);
  },
};
