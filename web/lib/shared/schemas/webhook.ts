import { z } from 'zod';
import { EVENT_TYPES } from '../enums';

export const createWebhookEndpointSchema = z.object({
  url: z.string().url().startsWith('https://', { message: 'Webhook URL must use HTTPS' }),
  description: z.string().max(200).optional(),
  eventTypes: z.array(z.enum(EVENT_TYPES)).min(1),
});
export type CreateWebhookEndpointInput = z.infer<typeof createWebhookEndpointSchema>;

export const updateWebhookEndpointSchema = z.object({
  url: z.string().url().startsWith('https://').optional(),
  description: z.string().max(200).optional(),
  eventTypes: z.array(z.enum(EVENT_TYPES)).min(1).optional(),
  enabled: z.boolean().optional(),
});
export type UpdateWebhookEndpointInput = z.infer<typeof updateWebhookEndpointSchema>;

/** Consecutive failed deliveries after which an endpoint is switched off automatically. */
export const WEBHOOK_AUTO_DISABLE_AFTER = 25;

/** An endpoint as the dashboard sees it. The signing secret is never included; only the last four characters. */
export type WebhookEndpointDto = {
  id: string;
  url: string;
  description: string | null;
  eventTypes: string[];
  enabled: boolean;
  /** Set when we switched it off after repeated failures. */
  autoDisabledAt: string | null;
  secretHint: string;
  stats: {
    totalDeliveries: number;
    totalFailures: number;
    consecutiveFailures: number;
    lastDeliveryAt: string | null;
    lastSuccessAt: string | null;
    lastFailureAt: string | null;
  };
  createdAt: string;
};

export type WebhookDeliveryDto = {
  id: string;
  /** The `X-Zliptal-Delivery` id; stable across retries of the same event. */
  deliveryId: string | null;
  eventType: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'DEAD';
  responseStatus: number | null;
  responseBodySnippet: string | null;
  error: string | null;
  deliveredAt: string | null;
  createdAt: string;
};

export type WebhookTestResultDto = { status: number; ok: boolean; error?: string };
