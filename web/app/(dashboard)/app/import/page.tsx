'use client';

import { ROLE_RANK } from '@/lib/shared';
import { useWorkspace } from '@/components/providers/workspace-provider';
import { FeatureGate } from '@/components/billing/feature-gate';
import { ImportWizard } from '@/components/imports/import-wizard';
import { Card, CardContent } from '@/components/ui/card';

export default function ImportPage() {
  const { currentWorkspace } = useWorkspace();
  const canImport = ROLE_RANK[currentWorkspace.role] >= ROLE_RANK.recruiter;
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-page-title">Import from CSV</h1>
        <p className="mt-1 text-sm text-muted-foreground">Bring existing candidates or jobs in from a spreadsheet.</p>
      </div>
      <FeatureGate feature="BULK_IMPORT">
        {canImport ? <ImportWizard /> : <Card><CardContent className="py-8 text-center text-sm text-muted-foreground">Ask a recruiter or admin to import files.</CardContent></Card>}
      </FeatureGate>
    </div>
  );
}
