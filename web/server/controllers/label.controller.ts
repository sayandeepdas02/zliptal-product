import type { HandlerContext } from '../api';
import { created, noContent } from '../api';
import { labelService } from '../services/label.service';
import type { CreateLabelInput, UpdateLabelInput, SetApplicationLabelsInput } from '../../lib/shared';

export const labelController = {
  list: async (c: HandlerContext) => {
    const labels = await labelService.list(c.auth.workspaceId!);
    return (labels);
  },

  create: async (c: HandlerContext) => {
    const label = await labelService.create(c.auth.workspaceId!, c.auth.user.id, c.body as CreateLabelInput);
    return created(label);
  },

  update: async (c: HandlerContext) => {
    const label = await labelService.update(
      c.auth.workspaceId!,
      c.auth.user.id,
      c.params.labelId,
      c.body as UpdateLabelInput,
    );
    return (label);
  },

  remove: async (c: HandlerContext) => {
    await labelService.remove(c.auth.workspaceId!, c.auth.user.id, c.params.labelId);
    return noContent();
  },

  setApplicationLabels: async (c: HandlerContext) => {
    const labels = await labelService.setApplicationLabels(
      c.auth.workspaceId!,
      c.params.applicationId,
      (c.body as SetApplicationLabelsInput).labelIds,
    );
    return (labels);
  },
};
