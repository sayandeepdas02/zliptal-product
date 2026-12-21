'use client';

import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Copy, Plus } from 'lucide-react';
import { API_SCOPE_LABELS, type ApiKeyDto, type CreatedApiKeyDto } from '@/lib/shared';
import { useApiKeyMutations, useApiKeys } from '@/hooks/use-api-keys';
import { CreateKeyDialog } from '@/components/developers/create-key-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/sonner';

const ago = (iso: string | null) => (iso ? formatDistanceToNow(new Date(iso), { addSuffix: true }) : 'never');

const CLI_SNIPPET = `npx -y @zliptal/cli login`;
const MCP_SNIPPET = `{
  "mcpServers": {
    "zliptal": { "command": "npx", "args": ["-y", "@zliptal/cli", "mcp"] }
  }
}`;

export default function DevelopersPage() {
  const { data: keys, isLoading } = useApiKeys();
  const { revoke } = useApiKeyMutations();
  const [creating, setCreating] = useState(false);
  const [token, setToken] = useState<CreatedApiKeyDto | null>(null);
  const [confirm, setConfirm] = useState<ApiKeyDto | null>(null);

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied`);
    } catch {
      toast.error('Could not copy. Select the text and copy it by hand.');
    }
  };

  const live = (keys ?? []).filter((k) => !k.revokedAt);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle as="h2">Use Zliptal from your terminal and AI tools</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Sign in once from the command line (no key to copy), then let Claude Code, Codex or Cursor search for talent through your account.
            Every spend shows its cost first, and you can set a daily limit.
          </p>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div>
            <p className="mb-1 font-medium">1. Sign in</p>
            <code className="block rounded-lg bg-secondary px-3 py-2 font-mono text-xs">{CLI_SNIPPET}</code>
          </div>
          <div>
            <p className="mb-1 font-medium">2. Optional: add it as an MCP server in your AI tool</p>
            <pre className="overflow-x-auto rounded-lg bg-secondary px-3 py-2 font-mono text-xs">{MCP_SNIPPET}</pre>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
          <div>
            <CardTitle as="h2">API keys</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">Keys for scripts and servers. Logins from the CLI appear here too.</p>
          </div>
          <Button size="sm" onClick={() => setCreating(true)}><Plus className="size-3.5" />New key</Button>
        </CardHeader>
      </Card>

      {isLoading ? (
        <Skeleton className="h-28 w-full" />
      ) : live.length === 0 ? (
        <Card><CardContent className="py-10 text-center text-sm text-muted-foreground">No keys yet.</CardContent></Card>
      ) : (
        live.map((k) => (
          <Card key={k.id}>
            <CardContent className="space-y-2 py-4 text-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium">{k.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">{k.prefix}…</p>
                </div>
                <Button size="sm" variant="ghost" onClick={() => setConfirm(k)}>Revoke</Button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {k.scopes.map((s) => <Badge key={s} variant="muted">{API_SCOPE_LABELS[s].label}</Badge>)}
                <Badge variant="outline">{k.surface}</Badge>
                {k.dailyCreditLimit != null && <Badge variant="warning">{k.spentToday}/{k.dailyCreditLimit} credits today</Badge>}
              </div>
              <p className="text-xs text-muted-foreground">
                {k.createdByName ? `${k.createdByName} · ` : ''}created {ago(k.createdAt)} · last used {ago(k.lastUsedAt)}
                {k.expiresAt ? ` · expires ${ago(k.expiresAt)}` : ''}
              </p>
            </CardContent>
          </Card>
        ))
      )}

      {creating && (
        <CreateKeyDialog
          onClose={() => setCreating(false)}
          onCreated={(k) => { setCreating(false); setToken(k); }}
        />
      )}

      <Dialog open={Boolean(token)} onOpenChange={(o) => !o && setToken(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Copy your key</DialogTitle>
            <DialogDescription>This is the only time we show it. If you lose it, revoke it and make a new one. Keep it out of code and chat.</DialogDescription>
          </DialogHeader>
          <code className="block break-all rounded-lg bg-secondary px-3 py-2.5 font-mono text-xs">{token?.token}</code>
          <DialogFooter>
            <Button variant="outline" onClick={() => copy(token?.token ?? '', 'Key')}><Copy className="size-3.5" />Copy</Button>
            <Button onClick={() => setToken(null)}>I have saved it</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(confirm)} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Revoke this key?</DialogTitle>
            <DialogDescription>Anything using “{confirm?.name}” stops working within a minute. This cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setConfirm(null)}>Cancel</Button>
            <Button
              variant="destructive"
              loading={revoke.isPending}
              onClick={() => confirm && revoke.mutate(confirm.id, {
                onSuccess: () => { toast.success('Key revoked'); setConfirm(null); },
                onError: (e) => toast.error(e instanceof Error ? e.message : 'Could not revoke'),
              })}
            >
              Revoke
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
