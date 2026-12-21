'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Terminal } from 'lucide-react';
import { ROLE_RANK, type ApiScope, type DevicePendingDto } from '@/lib/shared';
import { useWorkspace } from '@/components/providers/workspace-provider';
import { approveDevice, denyDevice, lookupDeviceCode } from '@/hooks/use-api-keys';
import { ScopePicker } from '@/components/developers/scope-picker';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Phase = 'enter' | 'review' | 'done' | 'denied';

/**
 * The page the CLI sends people to (`zliptal login`): confirm the short code, pick the workspace and the
 * permissions, approve. The CLI then collects its own key; nothing is copied by hand.
 */
export function ConnectDevice() {
  const params = useSearchParams();
  const { workspaces, currentWorkspace } = useWorkspace();
  const [code, setCode] = useState(params.get('code') ?? '');
  const [phase, setPhase] = useState<Phase>('enter');
  const [pending, setPending] = useState<DevicePendingDto | null>(null);
  const [workspaceId, setWorkspaceId] = useState(currentWorkspace.id);
  const [scopes, setScopes] = useState<ApiScope[]>([]);
  const [limit, setLimit] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [starter, setStarter] = useState(0);

  const role = workspaces.find((w) => w.id === workspaceId)?.role ?? 'viewer';
  const allowed: ApiScope[] = ROLE_RANK[role] >= ROLE_RANK.recruiter ? (pending?.requestedScopes ?? []) : (pending?.requestedScopes ?? []).filter((s) => s === 'read');

  const look = async (value: string) => {
    setBusy(true);
    setError(null);
    try {
      const found = await lookupDeviceCode(value);
      setPending(found);
      setScopes(found.requestedScopes);
      setPhase('review');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not check that code');
    } finally {
      setBusy(false);
    }
  };

  // Arriving from the terminal link: check the code straight away.
  useEffect(() => {
    const initial = params.get('code');
    if (initial) void look(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const approve = async () => {
    if (!pending) return;
    setBusy(true);
    setError(null);
    try {
      const res = await approveDevice({
        userCode: pending.userCode,
        workspaceId,
        scopes: scopes.filter((s) => allowed.includes(s)),
        dailyCreditLimit: limit ? Number(limit) : null,
      });
      setStarter(res.starterCredits);
      setPhase('done');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not approve');
    } finally {
      setBusy(false);
    }
  };

  const deny = async () => {
    if (!pending) return;
    await denyDevice(pending.userCode).catch(() => undefined);
    setPhase('denied');
  };

  if (phase === 'done') {
    return (
      <Card className="mx-auto max-w-lg">
        <CardContent className="space-y-3 py-10 text-center">
          <CheckCircle2 className="mx-auto size-10 text-primary" />
          <h1 className="text-lg font-semibold">You are connected</h1>
          <p className="text-sm text-muted-foreground">Go back to your terminal. It will finish signing in on its own, and you can close this tab.</p>
          {starter > 0 && (
            <p className="rounded-lg bg-secondary px-3 py-2 text-sm">
              We added <strong>{starter} starter credits</strong> to your account so you can try sourcing. See the cost before every spend.
            </p>
          )}
        </CardContent>
      </Card>
    );
  }

  if (phase === 'denied') {
    return (
      <Card className="mx-auto max-w-lg">
        <CardContent className="py-10 text-center text-sm text-muted-foreground">Login cancelled. Nothing was connected.</CardContent>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-lg">
      <CardHeader>
        <CardTitle as="h2" className="flex items-center gap-2"><Terminal className="size-4" />Connect a tool to Zliptal</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        {phase === 'enter' && (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              void look(code);
            }}
          >
            <p className="text-muted-foreground">Enter the code your terminal is showing.</p>
            <div className="space-y-1.5">
              <Label htmlFor="device-code">Code</Label>
              <Input id="device-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="ABCD-EFGH" autoComplete="off" className="font-mono uppercase tracking-widest" />
            </div>
            <Button type="submit" loading={busy} disabled={code.trim().length < 4}>Continue</Button>
          </form>
        )}

        {phase === 'review' && pending && (
          <>
            <p>
              <strong>{pending.clientName}</strong> wants to act as you. Check that the code <code className="font-mono">{pending.userCode}</code> matches your terminal, and only continue if you started this login.
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="device-ws">Workspace</Label>
              <select id="device-ws" value={workspaceId} onChange={(e) => { setWorkspaceId(e.target.value); setScopes([]); }} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                {workspaces.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Allow it to</Label>
              <ScopePicker value={scopes} onChange={setScopes} allowed={allowed} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="device-limit">Daily credit limit (optional)</Label>
              <Input id="device-limit" inputMode="numeric" value={limit} onChange={(e) => setLimit(e.target.value.replace(/\D/g, ''))} placeholder="No limit beyond your balance" />
              <p className="text-xs text-muted-foreground">A cap on what this connection can spend in one day.</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={approve} loading={busy} disabled={scopes.filter((s) => allowed.includes(s)).length === 0}>Approve</Button>
              <Button variant="ghost" onClick={deny} disabled={busy}>Cancel</Button>
            </div>
          </>
        )}

        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </CardContent>
    </Card>
  );
}
