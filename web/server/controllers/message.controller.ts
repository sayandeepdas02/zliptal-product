import type { HandlerContext } from '../api';
import { created } from '../api';
import { messageService } from '../services/message.service';
import type { SendMessageInput } from '../../lib/shared';

export const messageController = {
  list: async (c: HandlerContext) => {
    const messages = await messageService.listByApplication(c.auth.workspaceId!, c.params.applicationId);
    return (messages);
  },

  send: async (c: HandlerContext) => {
    const message = await messageService.sendAdHoc(
      c.auth.workspaceId!,
      c.params.applicationId,
      c.auth.user.id,
      c.body as SendMessageInput,
    );
    return created(message);
  },

  /** Public webhook — no auth, gated only by the URL secret. Untrusted payload. */
  inboundWebhook: async (c: HandlerContext) => {
    await messageService.receiveInbound(c.params.secret, c.body);
    return ({ received: true });
  },
};
