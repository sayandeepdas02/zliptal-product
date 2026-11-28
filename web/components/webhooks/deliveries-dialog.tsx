'use client';

import { format } from 'date-fns';
import type { WebhookDeliveryDto, WebhookEndpointDto } from '@/lib/shared';
import { useWebhookDeliveries } from '@/hooks/use-webhook-endpoints';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';

const STATUS: Record<WebhookDeliveryDto['status'], { label: string; variant: 'success' | 'destructive' | 'muted' }> = {
  SUCCESS: { label: 'Delivered', variant: 'success' },
  FAILED: { label: 'Failed', variant: 'destructive' },
  PENDING: { label: 'Pending', variant: 'muted' },
  DEAD: { label: 'Gave up', variant: 'destructive' },
};

/** The most recent deliveries for one endpoint. Retries of the same event share a delivery id. Kept for 30 days. */
export function DeliveriesDialog({ endpoint, onClose }: { endpoint: WebhookEndpointDto | null; onClose: () => void }) {
  const { data, isLoading } = useWebhookDeliveries(endpoint?.id ?? null);
  return (
    <Dialog open={Boolean(endpoint)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Recent deliveries</DialogTitle>
          <DialogDescription className="break-all">{endpoint?.url}. Kept for 30 days.</DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <Skeleton className="h-24 w-full" />
        ) : (data ?? []).length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">No deliveries yet. Send a test event to see one here.</p>
        ) : (
          <ul className="space-y-2">
            {data!.map((d) => {
              const s = STATUS[d.status];
              return (
                <li key={d.id} className="rounded-lg border border-border p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={s.variant}>{s.label}</Badge>
                    <span className="font-mono text-xs">{d.eventType}</span>
                    {d.responseStatus != null && <span className="text-xs text-muted-foreground">HTTP {d.responseStatus}</span>}
                    <span className="ml-auto text-xs text-muted-foreground">{format(new Date(d.createdAt), 'd MMM, h:mm:ss a')}</span>
                  </div>
                  {d.deliveryId && <p className="mt-1 break-all font-mono text-[11px] text-muted-foreground">{d.deliveryId}</p>}
                  {(d.error || d.responseBodySnippet) && (
                    <pre className="mt-1.5 max-h-24 overflow-auto whitespace-pre-wrap break-all rounded bg-secondary/60 p-2 text-[11px]">{d.error ?? d.responseBodySnippet}</pre>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
