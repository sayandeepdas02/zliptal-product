'use client';

import { useState } from 'react';
import { DEFAULT_API_SCOPES, ROLE_RANK, type ApiScope, type CreatedApiKeyDto } from '@/lib/shared';
import { useWorkspace } from '@/components/providers/workspace-provider';
import { useApiKeyMutations } from '@/hooks/use-api-keys';
import { ScopePicker } from '@/components/developers/scope-picker';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function CreateKeyDialog({ onClose, onCreated }: { onClose: () => void; onCreated: (key: CreatedApiKeyDto) => void }) {
  const { currentWorkspace } = useWorkspace();
  const { create } = useApiKeyMutations();
  const canWrite = ROLE_RANK[currentWorkspace.role] >= ROLE_RANK.recruiter;
  const [name, setName] = useState('');
  const [scopes, setScopes] = useState<ApiScope[]>(canWrite ? DEFAULT_API_SCOPES : ['read']);
  const [limit, setLimit] = useState('');
  const [days, setDays] = useState('90');
  const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    create.mutate(
      {
        name: name.trim(),
        scopes,
        surface: 'api',
        expiresInDays: days ? Number(days) : undefined,
        dailyCreditLimit: limit ? Number(limit) : null,
      },
      { onSuccess: onCreated, onError: (err) => setError(err instanceof Error ? err.message : 'Could not create the key') },
    );
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>New API key</DialogTitle>
            <DialogDescription>It acts as you, only in this workspace, and only with the permissions you tick.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="key-name">Name</Label>
            <Input id="key-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. My laptop, Claude Code" maxLength={80} autoFocus />
          </div>
          <div className="space-y-1.5">
            <Label>Permissions</Label>
            <ScopePicker value={scopes} onChange={setScopes} allowed={canWrite ? undefined : ['read']} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="key-limit">Daily credit limit</Label>
              <Input id="key-limit" inputMode="numeric" value={limit} onChange={(e) => setLimit(e.target.value.replace(/\D/g, ''))} placeholder="None" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="key-days">Expires in (days)</Label>
              <Input id="key-days" inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value.replace(/\D/g, ''))} placeholder="Never" />
            </div>
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={create.isPending} disabled={!name.trim() || scopes.length === 0}>Create key</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
