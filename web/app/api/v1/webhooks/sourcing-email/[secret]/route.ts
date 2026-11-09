import { route } from '@/server/api';
import { sourcingController } from '@/server/controllers/sourcing.controller';

export const POST = route({}, sourcingController.emailWebhook);
