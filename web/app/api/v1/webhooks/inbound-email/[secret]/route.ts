import { route } from '@/server/api';
import { messageController } from '@/server/controllers/message.controller';

export const POST = route({}, messageController.inboundWebhook);
