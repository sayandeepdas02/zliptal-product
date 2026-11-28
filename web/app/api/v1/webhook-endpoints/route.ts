import { plan, role, route } from '@/server/api';
import { webhookEndpointController } from '@/server/controllers/webhook-endpoint.controller';
import { createWebhookEndpointSchema } from '@/lib/shared';

export const GET = route({ auth: 'workspace', guards: [role('admin'), 'subscription', plan('OUTBOUND_WEBHOOKS')] }, webhookEndpointController.list);
export const POST = route({ auth: 'workspace', guards: [role('admin'), 'subscription', plan('OUTBOUND_WEBHOOKS')], body: createWebhookEndpointSchema }, webhookEndpointController.create);
