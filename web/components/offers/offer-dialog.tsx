'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import type { OfferDto } from '@/lib/shared';
import { useOfferMutations } from '@/hooks/use-offers';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/components/ui/sonner';

const toDateInput = (iso?: string) => (iso ? format(new Date(iso), 'yyyy-MM-dd') : '');

/** Create a draft offer, or edit an existing draft. Nothing reaches the candidate until you send it. */
export function OfferDialog({
  applicationId,
  offer,
  open,
  onOpenChange,
}: {
  applicationId: string;
  offer?: OfferDto;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const { create, update } = useOfferMutations(applicationId);
  const c = offer?.compensation;
  const [baseSalary, setBaseSalary] = useState(c ? String(c.baseSalary) : '');
  const [currency, setCurrency] = useState(c?.currency ?? 'USD');
  const [bonus, setBonus] = useState(c?.bonus != null ? String(c.bonus) : '');
  const [equity, setEquity] = useState(c?.equity ?? '');
  const [employmentType, setEmploymentType] = useState(c?.employmentType ?? '');
  const [startDate, setStartDate] = useState(toDateInput(c?.startDate));
  const [expiresAt, setExpiresAt] = useState(toDateInput(offer?.expiresAt));
  const [note, setNote] = useState(offer?.note ?? '');

  const valid = Number(baseSalary) > 0 && currency.trim() && startDate && expiresAt;
  const pending = create.isPending || update.isPending;

  const onSubmit = () => {
    const body = {
      baseSalary: Number(baseSalary),
      currency: currency.trim().toUpperCase(),
      bonus: bonus ? Number(bonus) : undefined,
      equity: equity.trim() || undefined,
      employmentType: employmentType.trim() || undefined,
      startDate: new Date(`${startDate}T00:00:00`).toISOString(),
      // The offer stays open until the end of the chosen day, in your local time.
      expiresAt: new Date(`${expiresAt}T23:59:59`).toISOString(),
      note: note.trim() || undefined,
    };
    const opts = {
      onSuccess: () => {
        toast.success(offer ? 'Offer updated' : 'Draft offer created');
        onOpenChange(false);
      },
      onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Could not save the offer'),
    };
    if (offer) update.mutate({ id: offer.id, ...body }, opts);
    else create.mutate(body, opts);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{offer ? 'Edit offer' : 'Create offer'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-[1fr_96px] gap-3">
            <Field label="Base salary" htmlFor="of-base" required>
              <Input id="of-base" type="number" min={0} value={baseSalary} onChange={(e) => setBaseSalary(e.target.value)} />
            </Field>
            <Field label="Currency" htmlFor="of-cur" required>
              <Input id="of-cur" maxLength={10} value={currency} onChange={(e) => setCurrency(e.target.value)} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Bonus" htmlFor="of-bonus">
              <Input id="of-bonus" type="number" min={0} value={bonus} onChange={(e) => setBonus(e.target.value)} />
            </Field>
            <Field label="Equity" htmlFor="of-eq">
              <Input id="of-eq" maxLength={200} value={equity} onChange={(e) => setEquity(e.target.value)} placeholder="e.g. 0.1% over 4 years" />
            </Field>
          </div>
          <Field label="Employment type" htmlFor="of-type">
            <Input id="of-type" value={employmentType} onChange={(e) => setEmploymentType(e.target.value)} placeholder="Full-time" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Start date" htmlFor="of-start" required>
              <Input id="of-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </Field>
            <Field label="Offer expires" htmlFor="of-exp" required hint="Last day the candidate can respond">
              <Input id="of-exp" type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
            </Field>
          </div>
          <Field label="Note to the candidate" htmlFor="of-note">
            <Textarea id="of-note" maxLength={2000} rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={onSubmit} disabled={!valid} loading={pending}>{offer ? 'Save changes' : 'Create draft'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
