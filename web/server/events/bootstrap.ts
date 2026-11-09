import { registerEventSubscribers } from './subscribers';

const g = globalThis as unknown as { __zliptalEventsReady?: boolean };

/**
 * Registers the domain-event subscribers exactly once per server instance. Imported by the
 * route kernel AND the queue drain, so events published from background jobs reach customer
 * webhooks too (the Express worker never registered them).
 */
export function ensureEventSubscribers(): void {
  if (g.__zliptalEventsReady) return;
  g.__zliptalEventsReady = true;
  registerEventSubscribers();
}
