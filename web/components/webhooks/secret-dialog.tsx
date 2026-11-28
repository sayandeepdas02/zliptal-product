'use client';

import { Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/components/ui/sonner';

/** Shows a signing secret exactly once. After this dialog closes it cannot be retrieved, only rotated. */
export function SecretDialog({ secret, onClose }: { secret: string | null; onClose: () => void }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(secret ?? '');
      toast.success('Secret copied');
    } catch {
      toast.error('Could not copy. Select the text and copy it by hand.');
    }
  };
  return (
    <Dialog open={Boolean(secret)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Copy your signing secret</DialogTitle>
          <DialogDescription>
            Use it to verify the signature on every delivery. This is the only time we show it. If you lose it, rotate the secret to get a new one.
          </DialogDescription>
        </DialogHeader>
        <code className="block break-all rounded-lg bg-secondary px-3 py-2.5 font-mono text-xs">{secret}</code>
        <DialogFooter>
          <Button variant="outline" onClick={copy}><Copy className="size-3.5" />Copy</Button>
          <Button onClick={onClose}>I have saved it</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
