import { route } from '@/server/api';
import { clerkWebhookController } from '@/server/controllers/clerk-webhook.controller';

/** Clerk (Svix) webhook: signature is verified over the untouched request; no per-IP limiter. */
export const POST = route({ raw: true, skipGeneralLimit: true }, clerkWebhookController.webhook);
