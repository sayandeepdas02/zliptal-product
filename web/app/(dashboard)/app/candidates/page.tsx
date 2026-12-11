'use client';

import Link from 'next/link';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CandidatesView } from '@/components/candidates/candidates-view';

export default function CandidatesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-page-title">Candidates</h1>
        <Button asChild variant="outline">
          <Link href="/app/import"><Upload className="size-4" /> Import CSV</Link>
        </Button>
      </div>
      <CandidatesView />
    </div>
  );
}
