'use client';

import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { ROLE_RANK } from '@/lib/shared';
import { useBillingStatus } from '@/hooks/use-billing';
import { useWorkspace } from '@/components/providers/workspace-provider';
import { Button } from '@/components/ui/button';
import { DataRequestDialog } from './data-request-dialog';

/** On the candidate profile. Shown to admins on plans that include the GDPR tools. */
export function DataRequestButton({ candidateId, candidateName }: { candidateId: string; candidateName: string }) {
  const { currentWorkspace } = useWorkspace();
  const { data } = useBillingStatus();
  const [open, setOpen] = useState(false);
  if (ROLE_RANK[currentWorkspace.role] < ROLE_RANK.admin || !data?.enabledFeatures.includes('GDPR_TOOLS')) return null;
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <ShieldAlert className="size-4" /> Data request
      </Button>
      {open && <DataRequestDialog candidateId={candidateId} candidateName={candidateName} open onOpenChange={setOpen} />}
    </>
  );
}
