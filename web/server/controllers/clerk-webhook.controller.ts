import { verifyWebhook } from '@clerk/backend/webhooks';
import type { HandlerContext } from '../api';
import { config } from '../config/env';
import { clerkSyncService } from '../services/clerk-sync.service';
import { badRequest } from '../utils/errors';
import { logger } from '../utils/logger';

export const clerkWebhookController = {
  /**
   * Public webhook — no auth, gated only by Svix signature verification of the
   * unconsumed request (`raw: true` route).
   */
  webhook: async (c: HandlerContext) => {
    let event;
    try {
      event = await verifyWebhook(c.req, {
        signingSecret: config.auth.clerkWebhookSecret,
      });
    } catch (err) {
      logger.warn({ err }, 'clerk webhook signature verification failed');
      throw badRequest('Invalid webhook signature');
    }
    await clerkSyncService.handle(event);
    return ({ received: true });
  },
};
