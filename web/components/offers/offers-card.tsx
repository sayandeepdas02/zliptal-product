'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Copy } from 'lucide-react';
import { ROLE_RANK, type OfferDto } from '@/lib/shared';
import { useApplicationOffers, useOfferMutations } from '@/hooks/use-offers';
import { useFeature } from '@/hooks/use-features';
import { useWorkspace } from '@/components/providers/workspace-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/sonner';
import { OfferDialog } from './offer-dialog';

const STATUS: Record<OfferDto['status'], { label: string; variant: 'muted' | 'primary' | 'success' | 'warning' | 'destructive' }> = {
  DRAFT: { label: 'Draft', variant: 'muted' },
  SENT: { label: 'Sent', variant: 'primary' },
  ACCEPTED: { label: 'Accepted', variant: 'success' },
  DECLINED: { label: 'Declined', variant: 'destructive' },
  EXPIRED: { label: 'Expired', variant: 'warning' },
  RESCINDED: { label: 'Rescinded', variant: 'muted' },
};

const money = (amount: number, currency: string) => {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString('en-US')}`;
  }
};

/** Offers for one application, on the candidate profile. Create and send are recruiter+, rescind is admin+. */
export function OffersCard({ applicationId, isActive = true }: { applicationId: string; isActive?: boolean }) {
  const enabled = useFeature('OFFER_MANAGEMENT');
  const { currentWorkspace } = useWorkspace();
  const canWrite = ROLE_RANK[currentWorkspace.role] >= ROLE_RANK.recruiter;
  const canRescind = ROLE_RANK[currentWorkspace.role] >= ROLE_RANK.admin;
  const { data: offers, isLoading } = useApplicationOffers(applicationId);
  const { send, rescind } = useOfferMutations(applicationId);
  const [editing, setEditing] = useState<OfferDto | 'new' | null>(null);
  const [confirm, setConfirm] = useState<{ kind: 'send' | 'rescind'; offer: OfferDto } | null>(null);

  if (!enabled) return null;
  const hasOpen = (offers ?? []).some((o) => o.status === 'DRAFT' || o.status === 'SENT');

  const run = () => {
    if (!confirm) return;
    const { kind, offer } = confirm;
    const mutation = kind === 'send' ? send : rescind;
    mutation.mutate(offer.id, {
      onSuccess: () => {
        toast.success(kind === 'send' ? 'Offer sent to the candidate' : 'Offer rescinded');
        setConfirm(null);
      },
      onError: (e) => toast.error(e instanceof Error ? e.message : 'Something went wrong'),
    });
  };

  const copyLink = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success('Offer link copied');
    } catch {
      toast.error('Could not copy the link');
    }
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Offers</CardTitle>
        {canWrite && isActive && !hasOpen && (
          <Button size="sm" variant="outline" onClick={() => setEditing('new')}>Create offer</Button>
        )}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-16 w-full" />
        ) : (offers ?? []).length === 0 ? (
          <p className="py-3 text-center text-sm text-muted-foreground">No offers yet. Create a draft, review it, then send it to the candidate.</p>
        ) : (
          <ul className="space-y-3">
            {offers!.map((o) => {
              const s = STATUS[o.status];
              return (
                <li key={o.id} className="rounded-lg border border-border p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{money(o.compensation.baseSalary, o.compensation.currency)}</span>
                    <Badge variant={s.variant}>{s.label}</Badge>
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    Starts {format(new Date(o.compensation.startDate), 'd MMM yyyy')} · expires {format(new Date(o.expiresAt), 'd MMM yyyy')}
                    {o.respondedAt && <> · responded {format(new Date(o.respondedAt), 'd MMM yyyy')}</>}
                  </div>
                  {o.decisionNote && <p className="mt-1.5 text-xs">Candidate note: {o.decisionNote}</p>}
                  {canWrite && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {o.status === 'DRAFT' && (
                        <>
                          <Button size="sm" onClick={() => setConfirm({ kind: 'send', offer: o })}>Send offer</Button>
                          <Button size="sm" variant="outline" onClick={() => setEditing(o)}>Edit</Button>
                        </>
                      )}
                      {o.status === 'SENT' && o.link && (
                        <Button size="sm" variant="outline" onClick={() => copyLink(o.link!)}><Copy className="size-3.5" />Copy link</Button>
                      )}
                      {o.status === 'SENT' && canRescind && (
                        <Button size="sm" variant="ghost" onClick={() => setConfirm({ kind: 'rescind', offer: o })}>Rescind</Button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>

      {editing && (
        <OfferDialog
          key={editing === 'new' ? 'new' : editing.id}
          applicationId={applicationId}
          offer={editing === 'new' ? undefined : editing}
          open
          onOpenChange={(o) => !o && setEditing(null)}
        />
      )}

      <Dialog open={Boolean(confirm)} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{confirm?.kind === 'send' ? 'Send this offer?' : 'Rescind this offer?'}</DialogTitle>
            <DialogDescription>
              {confirm?.kind === 'send'
                ? 'The candidate gets an email with a private link to review, accept or decline. Their stage moves to Offer.'
                : 'The link stops working and the candidate can no longer respond. They are not emailed, and their stage does not change.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(null)}>Cancel</Button>
            <Button variant={confirm?.kind === 'rescind' ? 'destructive' : 'default'} onClick={run} loading={send.isPending || rescind.isPending}>
              {confirm?.kind === 'send' ? 'Send offer' : 'Rescind offer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
