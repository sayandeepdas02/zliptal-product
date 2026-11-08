import type { JobHandler } from './index';
import type { BillingWebhookEvent } from '../../../../web/server/integrations/dodo/types';
import { billingService } from '../../../../web/server/services/billing.service';

export const processBillingWebhookHandler: JobHandler = async (payload: BillingWebhookEvent) => {
  await billingService.applyWebhookEvent(payload);
};
