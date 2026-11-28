'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { ScorecardDto } from '@/lib/shared';
import { useScorecardMutations, useScorecards } from '@/hooks/use-interviews';
import { useWorkspace } from '@/components/providers/workspace-provider';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/sonner';

type Draft = { id?: string; name: string; description: string; attributes: Array<{ id?: string; name: string; description: string }> };
const blank = (): Draft => ({ name: '', description: '', attributes: [{ name: '', description: '' }] });

export default function ScorecardsSettingsPage() {
  const { currentWorkspace } = useWorkspace();
  const canManage = currentWorkspace.role !== 'viewer';
  const { data, isLoading } = useScorecards();
  const { create, update, remove } = useScorecardMutations();
  const [draft, setDraft] = useState<Draft | null>(null);

  const save = () => {
    if (!draft) return;
    const attributes = draft.attributes.filter((a) => a.name.trim()).map((a) => ({ ...a, name: a.name.trim() }));
    const onError = (e: unknown) => toast.error(e instanceof Error ? e.message : 'Could not save scorecard');
    const onSuccess = () => { toast.success('Scorecard saved'); setDraft(null); };
    if (draft.id) update.mutate({ id: draft.id, name: draft.name, description: draft.description, attributes }, { onSuccess, onError });
    else create.mutate({ name: draft.name, description: draft.description, attributes }, { onSuccess, onError });
  };

  const edit = (s: ScorecardDto) => setDraft({ id: s.id, name: s.name, description: s.description, attributes: s.attributes.map((a) => ({ ...a })) });
  const set = (patch: Partial<Draft>) => setDraft((d) => (d ? { ...d, ...patch } : d));
  const valid = draft && draft.name.trim() && draft.attributes.some((a) => a.name.trim());

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Scorecards define the skills an interviewer rates (1–4) before giving an overall recommendation.</p>
        {canManage && <Button size="sm" onClick={() => setDraft(blank())}><Plus className="size-4" />New scorecard</Button>}
      </div>
      {isLoading ? (
        <Skeleton className="h-24 w-full" />
      ) : (data ?? []).length === 0 ? (
        <Card className="p-6 text-center text-sm text-muted-foreground">No scorecards yet. Create one, then attach it when you schedule an interview.</Card>
      ) : (
        data!.map((s) => (
          <Card key={s.id} className="flex items-start justify-between gap-3 p-4">
            <div className="min-w-0">
              <div className="font-medium">{s.name}</div>
              <div className="mt-1 text-xs text-muted-foreground">{s.attributes.map((a) => a.name).join(' · ')}</div>
            </div>
            {canManage && (
              <div className="flex shrink-0 gap-1.5">
                <Button size="sm" variant="outline" onClick={() => edit(s)}>Edit</Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`Delete ${s.name}`}
                  onClick={() => remove.mutate(s.id, { onSuccess: () => toast.success('Scorecard deleted'), onError: (e) => toast.error(e instanceof Error ? e.message : 'Could not delete') })}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            )}
          </Card>
        ))
      )}

      <Dialog open={!!draft} onOpenChange={(o) => !o && setDraft(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{draft?.id ? 'Edit scorecard' : 'New scorecard'}</DialogTitle></DialogHeader>
          {draft && (
            <div className="space-y-3">
              <Field label="Name" htmlFor="sc-name" required><Input id="sc-name" value={draft.name} onChange={(e) => set({ name: e.target.value })} placeholder="Engineering interview" /></Field>
              <Field label="Attributes to rate" required hint="Existing interviews keep the version they were scheduled with.">
                <div className="space-y-2">
                  {draft.attributes.map((a, i) => (
                    <div key={i} className="flex gap-2">
                      <Input aria-label={`Attribute ${i + 1}`} value={a.name} placeholder="e.g. Problem solving" onChange={(e) => set({ attributes: draft.attributes.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} />
                      <Button size="icon" variant="ghost" aria-label="Remove attribute" disabled={draft.attributes.length === 1} onClick={() => set({ attributes: draft.attributes.filter((_, j) => j !== i) })}><Trash2 className="size-4" /></Button>
                    </div>
                  ))}
                  {draft.attributes.length < 20 && <Button size="sm" variant="outline" onClick={() => set({ attributes: [...draft.attributes, { name: '', description: '' }] })}>Add attribute</Button>}
                </div>
              </Field>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDraft(null)}>Cancel</Button>
            <Button onClick={save} disabled={!valid} loading={create.isPending || update.isPending}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
