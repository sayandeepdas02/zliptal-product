import { role, route } from '@/server/api';
import { webhookEndpointController } from '@/server/controllers/webhook-endpoint.controller';
import { updateWebhookEndpointSchema } from '@/lib/shared';

export const DELETE = route({ auth: 'workspace', guards: [role('admin'), 'subscription'] }, webhookEndpointController.remove);
export const PATCH = route({ auth: 'workspace', guards: [role('admin'), 'subscription'], body: updateWebhookEndpointSchema }, webhookEndpointController.update);
