'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { ROLE_RANK, type GdprRequestDto } from '@/lib/shared';
import { useGdprMutations, useGdprRequests } from '@/hooks/use-gdpr';
import { useWorkspace } from '@/components/providers/workspace-provider';
import { FeatureGate } from '@/components/billing/feature-gate';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/sonner';

const STATUS: Record<GdprRequestDto['status'], { label: string; variant: 'muted' | 'primary' | 'success' | 'destructive' }> = {
  PENDING: { label: 'Queued', variant: 'muted' },
  PROCESSING: { label: 'In progress', variant: 'primary' },
  COMPLETED: { label: 'Completed', variant: 'success' },
  FAILED: { label: 'Failed', variant: 'destructive' },
};

export default function DataRequestsPage() {
  const { currentWorkspace } = useWorkspace();
  const isAdmin = ROLE_RANK[currentWorkspace.role] >= ROLE_RANK.admin;
  return (
    <FeatureGate feature="GDPR_TOOLS">
      {isAdmin ? <Body /> : <Card><CardContent className="py-8 text-center text-sm text-muted-foreground">Only workspace admins can manage data requests.</CardContent></Card>}
    </FeatureGate>
  );
}

function Body() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGdprRequests(page);
  const { retry } = useGdprMutations();
  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle as="h2">Data requests</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Anonymize or delete a candidate&apos;s data, or export it, from their profile using <strong>Data request</strong>. Erasure runs in the background and appears here.
          </p>
        </CardHeader>
      </Card>

      {isLoading ? (
        <Skeleton className="h-28 w-full" />
      ) : (data?.items ?? []).length === 0 ? (
        <Card><CardContent className="py-10 text-center text-sm text-muted-foreground">No data requests yet.</CardContent></Card>
      ) : (
        <>
          {data!.items.map((r) => {
            const s = STATUS[r.status];
            return (
              <Card key={r.id}>
                <CardContent className="space-y-1.5 py-4 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{r.candidateName ?? 'Deleted candidate'}</span>
                    <Badge variant="outline">{r.type === 'DELETE' ? 'Delete' : 'Anonymize'}</Badge>
                    <Badge variant={s.variant}>{s.label}</Badge>
                    <span className="ml-auto text-xs text-muted-foreground">{format(new Date(r.createdAt), 'd MMM yyyy, h:mm a')}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Requested by {r.requestedByName ?? 'a former member'} · {r.reason}
                    {r.completedAt && <> · completed {format(new Date(r.completedAt), 'd MMM yyyy')}</>}
                  </p>
                  {r.status === 'FAILED' && (
                    <div className="flex flex-wrap items-center gap-3">
                      {r.error && <p className="text-xs text-destructive">{r.error}</p>}
                      <Button
                        size="sm"
                        variant="outline"
                        loading={retry.isPending && retry.variables === r.id}
                        onClick={() => retry.mutate(r.id, { onSuccess: () => toast.success('Retrying'), onError: (e) => toast.error(e instanceof Error ? e.message : 'Could not retry') })}
                      >
                        Retry
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
          {pages > 1 && (
            <div className="flex items-center justify-between text-sm">
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <span className="text-muted-foreground">Page {page} of {pages}</span>
              <Button size="sm" variant="outline" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
