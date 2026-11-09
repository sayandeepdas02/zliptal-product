import type { CreateCheckoutInput, CreateCreditPackCheckoutInput } from '../../lib/shared';
import type { HandlerContext } from '../api';
import { billingService } from '../services/billing.service';

export const billingController = {
  createCheckout: async (c: HandlerContext) => {
    const { plan, billingCycle } = c.body as CreateCheckoutInput;
    const result = await billingService.createCheckout(c.auth.workspaceId!, c.auth.user.id, plan, billingCycle);
    return (result);
  },

  createCreditPackCheckout: async (c: HandlerContext) => {
    const { packId } = c.body as CreateCreditPackCheckoutInput;
    const result = await billingService.createCreditPackCheckout(c.auth.workspaceId!, c.auth.user.id, packId);
    return (result);
  },

  createLifetimeCheckout: async (c: HandlerContext) => {
    return await billingService.createLifetimeCheckout(c.auth.workspaceId!, c.auth.user.id);
  },

  getCredits: async (c: HandlerContext) => {
    return (await billingService.getCredits(c.auth.workspaceId!));
  },

  creditHistory: async (c: HandlerContext) => {
    const items = await billingService.getCreditHistory(c.auth.workspaceId!);
    return ({ items });
  },

  createPortalSession: async (c: HandlerContext) => {
    const result = await billingService.createPortalSession(c.auth.workspaceId!);
    return (result);
  },

  getStatus: async (c: HandlerContext) => {
    const status = await billingService.getStatus(c.auth.workspaceId!);
    return (status);
  },

  /**
   * Public webhook — no auth, gated only by signature verification over the raw body (`raw: true` route).
   */
  webhook: async (c: HandlerContext) => {
    await billingService.handleWebhook(Buffer.from(c.rawBody, 'utf8'), {
      'webhook-id': c.req.headers.get('webhook-id') ?? undefined,
      'webhook-signature': c.req.headers.get('webhook-signature') ?? undefined,
      'webhook-timestamp': c.req.headers.get('webhook-timestamp') ?? undefined,
    });
    return ({ received: true });
  },
};
