import crypto from 'node:crypto';
import { webhookEndpointRepository, webhookDeliveryRepository } from '../../repositories/webhook-endpoint.repository';
import { signPayload, validateUrlNotSSRF } from '../../services/webhook-endpoint.service';
import { WEBHOOK_AUTO_DISABLE_AFTER } from '../../../lib/shared';
import type { JobHandler } from './index';

export const sendWebhookHandler: JobHandler = async (payload, ctx) => {
  const { webhookEndpointId, workspaceId, eventType, eventId, payload: eventPayload, entityType, entityId, occurredAt } = payload;

  const endpoint = await webhookEndpointRepository.findById(webhookEndpointId);
  if (!endpoint || !endpoint.enabled) {
    ctx.logger.debug('endpoint disabled or deleted — skipping');
    return;
  }

  // The same id on every retry of an event, so receivers can de-duplicate by `X-Zliptal-Delivery`.
  const deliveryId = eventId ? `evt_${eventId}` : crypto.randomBytes(12).toString('hex');
  const envelope = {
    id: deliveryId,
    type: eventType,
    apiVersion: 'v1',
    createdAt: occurredAt,
    data: { entityType, entityId, ...eventPayload },
  };

  const body = JSON.stringify(envelope);
  const signature = signPayload(endpoint.secret, body);

  const delivery = await webhookDeliveryRepository.create({
    webhookEndpointId: endpoint._id,
    workspaceId,
    eventType,
    status: 'PENDING',
    requestPayload: envelope,
  });

  /** Counts a failure and switches the endpoint off once it has failed too many times in a row. */
  const recordFailure = async () => {
    const updated = await webhookEndpointRepository.incrementStats(webhookEndpointId, false);
    if ((updated?.stats?.consecutiveFailures ?? 0) >= WEBHOOK_AUTO_DISABLE_AFTER) {
      const disabled = await webhookEndpointRepository.autoDisable(webhookEndpointId);
      if (disabled) ctx.logger.warn({ webhookEndpointId }, 'webhook endpoint switched off after repeated failures');
    }
  };

  try {
    // Checked again at send time: the address can change after the URL was first accepted.
    await validateUrlNotSSRF(endpoint.url);
    const response = await fetch(endpoint.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Zliptal-Signature': `sha256=${signature}`,
        'X-Zliptal-Event': eventType,
        'X-Zliptal-Delivery': deliveryId,
      },
      body,
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000),
    });

    let responseBody = '';
    try {
      const reader = response.body?.getReader();
      if (reader) {
        const decoder = new TextDecoder();
        let bytes = 0;
        while (bytes < 2048) {
          const { done, value } = await reader.read();
          if (done) break;
          responseBody += decoder.decode(value, { stream: true });
          bytes += value.length;
        }
        reader.cancel();
      }
    } catch { /* ignore read errors */ }

    if (response.ok) {
      await webhookDeliveryRepository.update(String(delivery._id), {
        status: 'SUCCESS',
        responseStatus: response.status,
        responseBodySnippet: responseBody.slice(0, 2048),
        deliveredAt: new Date(),
      });
      await webhookEndpointRepository.incrementStats(webhookEndpointId, true);
    } else {
      await webhookDeliveryRepository.update(String(delivery._id), {
        status: 'FAILED',
        responseStatus: response.status,
        responseBodySnippet: responseBody.slice(0, 2048),
        deliveredAt: new Date(),
      });
      await recordFailure();
      throw new Error(`Webhook delivery failed: HTTP ${response.status}`);
    }
  } catch (err) {
    if (!(err as any)?.message?.startsWith('Webhook delivery failed')) {
      await webhookDeliveryRepository.update(String(delivery._id), {
        status: 'FAILED',
        error: (err as Error).message,
        deliveredAt: new Date(),
      });
      await recordFailure();
    }
    throw err;
  }
};
