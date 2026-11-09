import { role, route } from '@/server/api';
import { webhookEndpointController } from '@/server/controllers/webhook-endpoint.controller';
import { createWebhookEndpointSchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace', guards: [role('admin'), 'subscription'] }, webhookEndpointController.list);
export const POST = route({ auth: 'workspace', guards: [role('admin'), 'subscription'], body: createWebhookEndpointSchema }, webhookEndpointController.create);
