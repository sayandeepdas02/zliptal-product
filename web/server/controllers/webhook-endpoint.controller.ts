import type { HandlerContext } from '../api';
import { created } from '../api';
import { webhookEndpointService } from '../services/webhook-endpoint.service';
import { toWebhookDeliveryDto, toWebhookEndpointDto } from '../serializers/webhook.serializer';
import type { CreateWebhookEndpointInput, UpdateWebhookEndpointInput } from '../../lib/shared';

export const webhookEndpointController = {
  list: async (c: HandlerContext) => {
    const endpoints = await webhookEndpointService.list(c.auth.workspaceId!);
    return endpoints.map(toWebhookEndpointDto);
  },

  create: async (c: HandlerContext) => {
    const { endpoint, secret } = await webhookEndpointService.create(
      c.auth.workspaceId!,
      c.auth.user.id,
      c.body as CreateWebhookEndpointInput,
    );
    // The secret is shown once, here; every other response carries only its last four characters.
    return created({ ...toWebhookEndpointDto(endpoint.toObject()), secret });
  },

  update: async (c: HandlerContext) => {
    const endpoint = await webhookEndpointService.update(
      c.auth.workspaceId!,
      c.params.endpointId,
      c.body as UpdateWebhookEndpointInput,
    );
    return toWebhookEndpointDto(endpoint.toObject());
  },

  remove: async (c: HandlerContext) => {
    await webhookEndpointService.remove(c.auth.workspaceId!, c.params.endpointId);
    return ({ deleted: true });
  },

  rotateSecret: async (c: HandlerContext) => {
    const secret = await webhookEndpointService.rotateSecret(c.auth.workspaceId!, c.params.endpointId);
    return ({ secret });
  },

  sendTest: async (c: HandlerContext) => {
    const result = await webhookEndpointService.sendTest(c.auth.workspaceId!, c.params.endpointId);
    return (result);
  },

  deliveries: async (c: HandlerContext) => {
    const page = Number(c.query.page) || 1;
    const limit = Math.min(Number(c.query.limit) || 20, 100);
    const deliveries = await webhookEndpointService.getDeliveries(
      c.auth.workspaceId!,
      c.params.endpointId,
      { page, limit },
    );
    return deliveries.map((d) => toWebhookDeliveryDto(d.toObject()));
  },
};
