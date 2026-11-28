'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CheckCircle2, Download, FileUp } from 'lucide-react';
import { BULK_IMPORT_FIELDS } from '@/lib/shared';
import { useBulkImport, useBulkImportMutations } from '@/hooks/use-bulk-imports';
import { useJobs } from '@/hooks/use-jobs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/sonner';

type Entity = 'candidate' | 'job';
const NONE = '__none__';
const MAX_BYTES = 4 * 1024 * 1024;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const ALIASES: Record<string, string> = {
  fullname: 'name', candidatename: 'name', emailaddress: 'email', mail: 'email', phonenumber: 'phone', mobile: 'phone',
  city: 'location', linkedin: 'linkedinUrl', linkedinprofile: 'linkedinUrl', currentctc: 'currentSalary', expectedctc: 'expectedSalary',
  jobtitle: 'title', type: 'employmentType', jobtype: 'employmentType', mode: 'workMode', seats: 'openings', positions: 'openings',
};

/** Pre-fills the mapping by matching each header to a field's key, label or a common alias. Each field is used once. */
function suggestMapping(headers: string[], entity: Entity): Record<string, string | null> {
  const fields = BULK_IMPORT_FIELDS[entity];
  const used = new Set<string>();
  const out: Record<string, string | null> = {};
  for (const h of headers) {
    const n = norm(h);
    const match = fields.find((f) => !used.has(f.key) && (norm(f.key) === n || norm(f.label) === n || ALIASES[n] === f.key));
    out[h] = match?.key ?? null;
    if (match) used.add(match.key);
  }
  return out;
}

/** Upload a CSV, map its columns, check it, then import. Candidates are added to a job you choose. */
export function ImportWizard() {
  const [entity, setEntity] = useState<Entity>('candidate');
  const [jobId, setJobId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [importId, setImportId] = useState<string | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, string | null>>({});
  const { data: jobs } = useJobs({ status: 'all' });
  const { data: bulkImport } = useBulkImport(importId);
  const { upload, mapColumns, commit, errorReport } = useBulkImportMutations();
  const fail = (e: unknown) => toast.error(e instanceof Error ? e.message : 'Something went wrong');

  const reset = () => {
    setImportId(null);
    setFile(null);
    setHeaders([]);
    setMapping({});
  };

  const pickFile = (f: File | null) => {
    if (f && f.size > MAX_BYTES) return toast.error('That file is over 4 MB. Split it into smaller files.');
    setFile(f);
  };

  const startUpload = () => {
    if (!file) return;
    upload.mutate(
      { file, entityType: entity, jobId: entity === 'candidate' ? jobId : undefined },
      {
        onSuccess: (res) => {
          setImportId(res.bulkImport.id);
          setHeaders(res.headers);
          setMapping(suggestMapping(res.headers, entity));
        },
        onError: fail,
      },
    );
  };

  const fields = BULK_IMPORT_FIELDS[bulkImport?.entityType ?? entity];
  const mappedKeys = new Set(Object.values(mapping).filter(Boolean));
  const missing = fields.filter((f) => f.required && !mappedKeys.has(f.key));
  const jobName = (jobs ?? []).find((j) => j.id === bulkImport?.jobId)?.title;

  // ---- Step 1: choose what to import and the file
  if (!bulkImport) {
    return (
      <Card>
        <CardHeader><CardTitle as="h2">1. Choose a file</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Field label="What are you importing?">
            <Select value={entity} onValueChange={(v) => setEntity(v as Entity)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="candidate">Candidates</SelectItem>
                <SelectItem value="job">Jobs (added as drafts)</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          {entity === 'candidate' && (
            <Field label="Add them to this job" required hint="Imported candidates start in the Applied stage. No emails are sent and nothing is AI-screened.">
              <Select value={jobId} onValueChange={setJobId}>
                <SelectTrigger><SelectValue placeholder="Choose a job" /></SelectTrigger>
                <SelectContent>
                  {(jobs ?? []).map((j) => <SelectItem key={j.id} value={j.id}>{j.title}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
          )}
          <Field label="CSV file" htmlFor="import-file" required hint="A header row is required. Up to 4 MB.">
            <input id="import-file" type="file" accept=".csv,text/csv" onChange={(e) => pickFile(e.target.files?.[0] ?? null)} className="block w-full text-sm file:mr-3 file:rounded-md file:border file:border-border file:bg-secondary file:px-3 file:py-1.5 file:text-sm" />
          </Field>
          <Button onClick={startUpload} disabled={!file || (entity === 'candidate' && !jobId)} loading={upload.isPending}>
            <FileUp className="size-4" /> Upload and continue
          </Button>
        </CardContent>
      </Card>
    );
  }

  // ---- Step 2: map columns
  if (bulkImport.status === 'UPLOADED' || (bulkImport.status === 'FAILED' && headers.length > 0 && !bulkImport.processedRows)) {
    return (
      <Card>
        <CardHeader><CardTitle as="h2">2. Match your columns</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {bulkImport.error && <p className="text-sm text-destructive">{bulkImport.error}</p>}
          <p className="text-sm text-muted-foreground">Choose which field each column in <strong>{bulkImport.fileName}</strong> fills. Leave a column unmatched to skip it.</p>
          <div className="space-y-2">
            {headers.map((h) => (
              <div key={h} className="grid grid-cols-[1fr_1fr] items-center gap-3 text-sm">
                <span className="truncate font-medium">{h}</span>
                <Select value={mapping[h] ?? NONE} onValueChange={(v) => setMapping((m) => ({ ...m, [h]: v === NONE ? null : v }))}>
                  <SelectTrigger aria-label={`Field for ${h}`}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE}>Skip this column</SelectItem>
                    {fields.map((f) => (
                      <SelectItem key={f.key} value={f.key} disabled={mappedKeys.has(f.key) && mapping[h] !== f.key}>
                        {f.label}{f.required ? ' *' : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>
          {missing.length > 0 && <p className="text-xs text-muted-foreground">Still needed: {missing.map((f) => f.label).join(', ')}.</p>}
          <div className="flex gap-2">
            <Button variant="outline" onClick={reset}>Start over</Button>
            <Button disabled={missing.length > 0} loading={mapColumns.isPending} onClick={() => mapColumns.mutate({ id: bulkImport.id, mapping }, { onError: fail })}>Check my file</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // ---- Checking / importing in the background
  if (bulkImport.status === 'VALIDATING' || bulkImport.status === 'PROCESSING') {
    const processing = bulkImport.status === 'PROCESSING';
    return (
      <Card>
        <CardContent className="space-y-3 py-8 text-center text-sm">
          <Skeleton className="mx-auto h-2 w-48" />
          <p className="font-medium">{processing ? 'Importing…' : 'Checking your file…'}</p>
          {processing && <p className="text-muted-foreground">{bulkImport.processedRows} of {bulkImport.totalRows} rows</p>}
          <p className="text-xs text-muted-foreground">You can leave this page. The import keeps running.</p>
        </CardContent>
      </Card>
    );
  }

  // ---- Step 3: review
  if (bulkImport.status === 'VALIDATED') {
    return (
      <Card>
        <CardHeader><CardTitle as="h2">3. Review and import</CardTitle></CardHeader>
        <CardContent className="space-y-4 text-sm">
          <p>
            <strong>{bulkImport.validRows}</strong> of {bulkImport.totalRows} rows are ready
            {bulkImport.invalidRows > 0 && <> and <strong>{bulkImport.invalidRows}</strong> have problems and will be skipped</>}.
            {bulkImport.entityType === 'candidate' && jobName && <> They will be added to <strong>{jobName}</strong>.</>}
          </p>
          {bulkImport.rowErrors.length > 0 && (
            <ul className="max-h-48 space-y-1 overflow-auto rounded-lg bg-secondary/60 p-3 text-xs">
              {bulkImport.rowErrors.map((r) => <li key={r.rowIndex}><span className="font-medium">Row {r.rowIndex}:</span> {r.errors.join('; ')}</li>)}
            </ul>
          )}
          <div className="flex gap-2">
            <Button variant="outline" onClick={reset}>Start over</Button>
            <Button disabled={bulkImport.validRows === 0} loading={commit.isPending} onClick={() => commit.mutate(bulkImport.id, { onError: fail })}>
              Import {bulkImport.validRows} {bulkImport.entityType === 'candidate' ? 'candidates' : 'jobs'}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // ---- Done (or failed after starting)
  const ok = bulkImport.status === 'COMPLETED';
  return (
    <Card>
      <CardContent className="space-y-4 py-8 text-center text-sm">
        {ok ? <CheckCircle2 className="mx-auto size-8 text-success" /> : <Badge variant="destructive">Import failed</Badge>}
        <p className="font-medium">{ok ? `${bulkImport.succeededRows} imported${bulkImport.failedRows ? `, ${bulkImport.failedRows} skipped` : ''}` : bulkImport.error ?? 'Something went wrong.'}</p>
        <div className="flex flex-wrap justify-center gap-2">
          {ok && <Button asChild><Link href={bulkImport.entityType === 'candidate' ? '/app/candidates' : '/app/jobs'}>{bulkImport.entityType === 'candidate' ? 'View candidates' : 'View jobs'}</Link></Button>}
          {bulkImport.hasErrorReport && (
            <Button
              variant="outline"
              loading={errorReport.isPending}
              onClick={() => errorReport.mutate(bulkImport.id, { onSuccess: (r) => r.url && window.open(r.url, '_blank', 'noopener'), onError: fail })}
            >
              <Download className="size-4" /> Download skipped rows
            </Button>
          )}
          <Button variant="outline" onClick={reset}>Import another file</Button>
        </div>
      </CardContent>
    </Card>
  );
}
