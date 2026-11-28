import { plan, role, route } from '@/server/api';
import { webhookEndpointController } from '@/server/controllers/webhook-endpoint.controller';

export const GET = route({ auth: 'workspace', guards: [role('admin'), 'subscription', plan('OUTBOUND_WEBHOOKS')] }, webhookEndpointController.deliveries);
