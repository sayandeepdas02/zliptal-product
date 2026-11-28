'use client';

import { useMemo, useState } from 'react';
import { EVENT_TYPES, type WebhookEndpointDto } from '@/lib/shared';
import { useWebhookMutations } from '@/hooks/use-webhook-endpoints';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/components/ui/sonner';
import { cn } from '@/lib/utils';

/** Events grouped by their first segment (job, application, candidate, ...). */
function groupEvents() {
  const groups = new Map<string, string[]>();
  for (const type of EVENT_TYPES) {
    const key = type.split('.')[0];
    groups.set(key, [...(groups.get(key) ?? []), type]);
  }
  return [...groups.entries()];
}

const titleCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Create an endpoint, or edit an existing one's URL, description and events. */
export function EndpointDialog({
  endpoint,
  open,
  onOpenChange,
  onCreated,
}: {
  endpoint?: WebhookEndpointDto;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  /** Called with the signing secret, which is only available at creation. */
  onCreated?: (secret: string) => void;
}) {
  const { create, update } = useWebhookMutations();
  const groups = useMemo(groupEvents, []);
  const [url, setUrl] = useState(endpoint?.url ?? '');
  const [description, setDescription] = useState(endpoint?.description ?? '');
  const [events, setEvents] = useState<string[]>(endpoint?.eventTypes ?? []);

  const valid = /^https:\/\/\S+$/.test(url.trim()) && events.length > 0;
  const toggle = (type: string) => setEvents((cur) => (cur.includes(type) ? cur.filter((x) => x !== type) : [...cur, type]));
  const toggleGroup = (types: string[]) =>
    setEvents((cur) => (types.every((t) => cur.includes(t)) ? cur.filter((t) => !types.includes(t)) : [...new Set([...cur, ...types])]));

  const onSubmit = () => {
    const body = { url: url.trim(), description: description.trim() || undefined, eventTypes: events as never };
    const fail = (e: unknown) => toast.error(e instanceof Error ? e.message : 'Could not save the endpoint');
    if (endpoint) {
      update.mutate({ id: endpoint.id, ...body }, { onSuccess: () => { toast.success('Endpoint updated'); onOpenChange(false); }, onError: fail });
    } else {
      create.mutate(body, { onSuccess: (res) => { onOpenChange(false); onCreated?.(res.secret); }, onError: fail });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{endpoint ? 'Edit endpoint' : 'Add endpoint'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <Field label="Endpoint URL" htmlFor="wh-url" required hint="Must start with https://">
            <Input id="wh-url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/hooks/zliptal" />
          </Field>
          <Field label="Description" htmlFor="wh-desc">
            <Input id="wh-desc" maxLength={200} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. Sync hires to our HRIS" />
          </Field>
          <Field label={`Events (${events.length} selected)`} required>
            <div className="space-y-3">
              {groups.map(([group, types]) => {
                const all = types.every((t) => events.includes(t));
                return (
                  <div key={group}>
                    <button
                      type="button"
                      onClick={() => toggleGroup(types)}
                      className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground hover:text-foreground"
                    >
                      {titleCase(group)} {all ? '(clear)' : '(select all)'}
                    </button>
                    <div className="flex flex-wrap gap-1.5">
                      {types.map((t) => {
                        const on = events.includes(t);
                        return (
                          <button
                            key={t}
                            type="button"
                            aria-pressed={on}
                            onClick={() => toggle(t)}
                            className={cn('rounded-full border px-2.5 py-1 font-mono text-xs transition-colors', on ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-secondary')}
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={onSubmit} disabled={!valid} loading={create.isPending || update.isPending}>{endpoint ? 'Save changes' : 'Add endpoint'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
