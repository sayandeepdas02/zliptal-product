import type { WebhookDeliveryDto, WebhookEndpointDto } from '../../lib/shared';

const iso = (d: unknown) => (d ? new Date(d as string).toISOString() : null);

/** Everything an endpoint exposes to the dashboard, minus the secret (only its last four characters). */
export function toWebhookEndpointDto(e: any): WebhookEndpointDto {
  const s = e.stats ?? {};
  return {
    id: String(e._id),
    url: e.url,
    description: e.description ?? null,
    eventTypes: [...(e.eventTypes ?? [])],
    enabled: Boolean(e.enabled),
    autoDisabledAt: iso(e.autoDisabledAt),
    secretHint: `…${String(e.secret ?? '').slice(-4)}`,
    stats: {
      totalDeliveries: s.totalDeliveries ?? 0,
      totalFailures: s.totalFailures ?? 0,
      consecutiveFailures: s.consecutiveFailures ?? 0,
      lastDeliveryAt: iso(s.lastDeliveryAt),
      lastSuccessAt: iso(s.lastSuccessAt),
      lastFailureAt: iso(s.lastFailureAt),
    },
    createdAt: new Date(e.createdAt).toISOString(),
  };
}

export function toWebhookDeliveryDto(d: any): WebhookDeliveryDto {
  return {
    id: String(d._id),
    deliveryId: d.requestPayload?.id ?? null,
    eventType: d.eventType,
    status: d.status,
    responseStatus: d.responseStatus ?? null,
    responseBodySnippet: d.responseBodySnippet ?? null,
    error: d.error ?? null,
    deliveredAt: iso(d.deliveredAt),
    createdAt: new Date(d.createdAt).toISOString(),
  };
}
