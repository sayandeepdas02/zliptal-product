import type { HandlerContext } from '../api';
import { created } from '../api';
import { offerService } from '../services/offer.service';
import type { CreateOfferInput, UpdateOfferInput } from '../../lib/shared';

function actor(c: HandlerContext) {
  return { userId: c.auth.user.id, label: c.auth.user.name };
}

export const offerController = {
  create: async (c: HandlerContext) => {
    const offer = await offerService.create(
      c.auth.workspaceId!,
      c.params.applicationId,
      c.auth.user.id,
      c.body as CreateOfferInput,
    );
    return created(offer);
  },
  update: async (c: HandlerContext) => {
    return await offerService.update(c.auth.workspaceId!, c.params.offerId, c.body as UpdateOfferInput);
  },
  send: async (c: HandlerContext) => {
    return (await offerService.send(c.auth.workspaceId!, c.params.offerId, actor(c)));
  },
  rescind: async (c: HandlerContext) => {
    return (await offerService.rescind(c.auth.workspaceId!, c.params.offerId, actor(c)));
  },
  listForApplication: async (c: HandlerContext) => {
    return (await offerService.listForApplication(c.auth.workspaceId!, c.params.applicationId));
  },

  // ---- Public, token-gated ----
  getByToken: async (c: HandlerContext) => {
    return (await offerService.getByToken(c.params.token));
  },
  respond: async (c: HandlerContext) => {
    return (await offerService.respond(c.params.token, c.body));
  },
};
