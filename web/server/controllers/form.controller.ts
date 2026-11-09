import type { HandlerContext } from '../api';
import { formService } from '../services/form.service';
import type { UpsertFormInput } from '../../lib/shared';

export const formController = {
  get: async (c: HandlerContext) => {
    const form = await formService.getOrCreate(c.auth.workspaceId!, c.params.jobId);
    return (form);
  },

  update: async (c: HandlerContext) => {
    const body = c.body as UpsertFormInput;
    const form = await formService.update(c.auth.workspaceId!, c.params.jobId, body.questions);
    return (form);
  },
};
