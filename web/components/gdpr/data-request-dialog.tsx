'use client';

import { useState } from 'react';
import { Download, ShieldAlert } from 'lucide-react';
import { downloadJson, useGdprMutations } from '@/hooks/use-gdpr';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/sonner';
import { cn } from '@/lib/utils';

type Action = 'EXPORT' | 'ANONYMIZE' | 'DELETE';

const OPTIONS: { value: Action; title: string; body: string }[] = [
  { value: 'EXPORT', title: 'Export their data', body: 'Download everything we hold about this person as a JSON file, for a subject access request.' },
  { value: 'ANONYMIZE', title: 'Anonymize', body: 'Remove their name, contact details, resume, answers and free text. The pipeline stays for reporting, with no way to identify them.' },
  { value: 'DELETE', title: 'Delete permanently', body: 'Erase them and every application, message, interview and offer. This cannot be undone.' },
];

/** Admin-only: export, anonymize or delete one candidate's data. Erasure runs in the background. */
export function DataRequestDialog({ candidateId, candidateName, open, onOpenChange }: { candidateId: string; candidateName: string; open: boolean; onOpenChange: (o: boolean) => void }) {
  const { request, exportData } = useGdprMutations();
  const [action, setAction] = useState<Action>('EXPORT');
  const [reason, setReason] = useState('');
  const [typed, setTyped] = useState('');

  const erasing = action !== 'EXPORT';
  const valid = action === 'EXPORT' || (reason.trim().length > 0 && (action !== 'DELETE' || typed === 'DELETE'));

  const submit = () => {
    const fail = (e: unknown) => toast.error(e instanceof Error ? e.message : 'Something went wrong');
    if (action === 'EXPORT') {
      exportData.mutate(candidateId, {
        onSuccess: (bundle) => {
          downloadJson(bundle, `candidate-data-${candidateId}.json`);
          toast.success('Export downloaded');
          onOpenChange(false);
        },
        onError: fail,
      });
      return;
    }
    request.mutate(
      { candidateId, type: action, reason: reason.trim() },
      {
        onSuccess: () => {
          toast.success(action === 'DELETE' ? 'Deletion started' : 'Anonymization started');
          onOpenChange(false);
        },
        onError: fail,
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Data request for {candidateName}</DialogTitle>
          <DialogDescription>Choose what to do with this person&apos;s data. Every request is logged.</DialogDescription>
        </DialogHeader>
        <div role="radiogroup" aria-label="Request type" className="space-y-2">
          {OPTIONS.map((o) => (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={action === o.value}
              onClick={() => setAction(o.value)}
              className={cn('w-full rounded-lg border p-3 text-left text-sm transition-colors', action === o.value ? 'border-primary bg-primary/5' : 'border-border hover:bg-secondary')}
            >
              <span className="flex items-center gap-2 font-medium">
                {o.value === 'EXPORT' ? <Download className="size-3.5" /> : <ShieldAlert className="size-3.5" />}
                {o.title}
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{o.body}</span>
            </button>
          ))}
        </div>
        {erasing && (
          <div className="space-y-3">
            <Field label="Reason" htmlFor="gdpr-reason" required hint="Kept in the request log. Don't include personal details.">
              <Textarea id="gdpr-reason" rows={2} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
            </Field>
            {action === 'DELETE' && (
              <Field label="Type DELETE to confirm" htmlFor="gdpr-confirm" required>
                <Input id="gdpr-confirm" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
              </Field>
            )}
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant={action === 'DELETE' ? 'destructive' : 'default'} onClick={submit} disabled={!valid} loading={request.isPending || exportData.isPending}>
            {action === 'EXPORT' ? 'Download export' : action === 'DELETE' ? 'Delete permanently' : 'Anonymize'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
