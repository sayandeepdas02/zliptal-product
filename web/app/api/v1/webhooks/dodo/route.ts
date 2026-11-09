import { route } from '@/server/api';
import { billingController } from '@/server/controllers/billing.controller';

/** Dodo Payments webhook: signature is verified over the raw body; no per-IP limiter. */
export const POST = route({ raw: true, skipGeneralLimit: true }, billingController.webhook);
