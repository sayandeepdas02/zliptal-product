'use client';

import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Plus } from 'lucide-react';
import { ROLE_RANK, type WebhookEndpointDto } from '@/lib/shared';
import { useWebhookEndpoints, useWebhookMutations } from '@/hooks/use-webhook-endpoints';
import { useWorkspace } from '@/components/providers/workspace-provider';
import { FeatureGate } from '@/components/billing/feature-gate';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/sonner';
import { DeliveriesDialog } from '@/components/webhooks/deliveries-dialog';
import { EndpointDialog } from '@/components/webhooks/endpoint-dialog';
import { SecretDialog } from '@/components/webhooks/secret-dialog';

const ago = (iso: string | null) => (iso ? formatDistanceToNow(new Date(iso), { addSuffix: true }) : 'never');

export default function WebhooksPage() {
  const { currentWorkspace } = useWorkspace();
  const isAdmin = ROLE_RANK[currentWorkspace.role] >= ROLE_RANK.admin;
  return (
    <FeatureGate feature="OUTBOUND_WEBHOOKS">
      {isAdmin ? <WebhooksBody /> : (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">Only workspace admins can manage webhooks.</CardContent>
        </Card>
      )}
    </FeatureGate>
  );
}

function WebhooksBody() {
  const { data: endpoints, isLoading } = useWebhookEndpoints();
  const { update, remove, rotate, test } = useWebhookMutations();
  const [editing, setEditing] = useState<WebhookEndpointDto | 'new' | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [viewing, setViewing] = useState<WebhookEndpointDto | null>(null);
  const [confirm, setConfirm] = useState<{ kind: 'delete' | 'rotate'; endpoint: WebhookEndpointDto } | null>(null);

  const fail = (e: unknown) => toast.error(e instanceof Error ? e.message : 'Something went wrong');

  const runConfirm = () => {
    if (!confirm) return;
    const { kind, endpoint } = confirm;
    if (kind === 'delete') {
      remove.mutate(endpoint.id, { onSuccess: () => { toast.success('Endpoint deleted'); setConfirm(null); }, onError: fail });
    } else {
      rotate.mutate(endpoint.id, { onSuccess: (r) => { setConfirm(null); setSecret(r.secret); }, onError: fail });
    }
  };

  const sendTest = (e: WebhookEndpointDto) =>
    test.mutate(e.id, {
      onSuccess: (r) => (r.ok ? toast.success(`Test delivered (HTTP ${r.status})`) : toast.error(r.error ? `Test failed: ${r.error}` : `Test failed (HTTP ${r.status})`)),
      onError: fail,
    });

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
          <div>
            <CardTitle as="h2">Webhooks</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Send events from your hiring pipeline to your own systems. Each delivery is signed with your endpoint&apos;s secret (HMAC SHA-256, header <code className="font-mono text-xs">X-Zliptal-Signature</code>).
            </p>
          </div>
          <Button size="sm" onClick={() => setEditing('new')}><Plus className="size-3.5" />Add endpoint</Button>
        </CardHeader>
      </Card>

      {isLoading ? (
        <Skeleton className="h-28 w-full" />
      ) : (endpoints ?? []).length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">No endpoints yet. Add one to start receiving events.</CardContent>
        </Card>
      ) : (
        endpoints!.map((e) => (
          <Card key={e.id}>
            <CardContent className="space-y-3 py-4 text-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="break-all font-medium">{e.url}</p>
                  {e.description && <p className="text-xs text-muted-foreground">{e.description}</p>}
                </div>
                <Switch
                  checked={e.enabled}
                  aria-label={e.enabled ? 'Disable endpoint' : 'Enable endpoint'}
                  onCheckedChange={(enabled) => update.mutate({ id: e.id, enabled }, { onError: fail })}
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <Badge variant="muted">{e.eventTypes.length} events</Badge>
                {e.autoDisabledAt && <Badge variant="warning">Switched off after repeated failures</Badge>}
                <span className="text-muted-foreground">Secret {e.secretHint}</span>
                <span className="text-muted-foreground">· last success {ago(e.stats.lastSuccessAt)}</span>
                {e.stats.lastFailureAt && <span className="text-muted-foreground">· last failure {ago(e.stats.lastFailureAt)}</span>}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => sendTest(e)} loading={test.isPending && test.variables === e.id}>Send test</Button>
                <Button size="sm" variant="outline" onClick={() => setViewing(e)}>Deliveries</Button>
                <Button size="sm" variant="outline" onClick={() => setEditing(e)}>Edit</Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirm({ kind: 'rotate', endpoint: e })}>Rotate secret</Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirm({ kind: 'delete', endpoint: e })}>Delete</Button>
              </div>
            </CardContent>
          </Card>
        ))
      )}

      {editing && (
        <EndpointDialog
          key={editing === 'new' ? 'new' : editing.id}
          endpoint={editing === 'new' ? undefined : editing}
          open
          onOpenChange={(o) => !o && setEditing(null)}
          onCreated={setSecret}
        />
      )}
      <SecretDialog secret={secret} onClose={() => setSecret(null)} />
      <DeliveriesDialog endpoint={viewing} onClose={() => setViewing(null)} />

      <Dialog open={Boolean(confirm)} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{confirm?.kind === 'delete' ? 'Delete this endpoint?' : 'Rotate the signing secret?'}</DialogTitle>
            <DialogDescription>
              {confirm?.kind === 'delete'
                ? 'Events stop being sent to it and its delivery history is no longer shown.'
                : 'The old secret stops working immediately. Update your receiver with the new one right away or its signature checks will fail.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(null)}>Cancel</Button>
            <Button variant={confirm?.kind === 'delete' ? 'destructive' : 'default'} onClick={runConfirm} loading={remove.isPending || rotate.isPending}>
              {confirm?.kind === 'delete' ? 'Delete endpoint' : 'Rotate secret'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
