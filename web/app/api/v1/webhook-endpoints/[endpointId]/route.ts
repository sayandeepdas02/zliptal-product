import { plan, role, route } from '@/server/api';
import { webhookEndpointController } from '@/server/controllers/webhook-endpoint.controller';
import { updateWebhookEndpointSchema } from '@/lib/shared';

export const DELETE = route({ auth: 'workspace', guards: [role('admin'), 'subscription', plan('OUTBOUND_WEBHOOKS')] }, webhookEndpointController.remove);
export const PATCH = route({ auth: 'workspace', guards: [role('admin'), 'subscription', plan('OUTBOUND_WEBHOOKS')], body: updateWebhookEndpointSchema }, webhookEndpointController.update);
