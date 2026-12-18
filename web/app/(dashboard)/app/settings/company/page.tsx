'use client';

import { useEffect, useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { useCompany, useUpdateCompany, useUploadCompanyLogo } from '@/hooks/use-company';
import { useSetCareersSlug, checkCareersSlug } from '@/hooks/use-careers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/ui/field';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/sonner';
import { publicConfig } from '@/lib/config';

const MAX_LOGO_BYTES = 1024 * 1024;
const ALLOWED_LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

type SlugStatus = 'idle' | 'checking' | 'available' | 'taken' | 'invalid' | 'current';

/**
 * Company profile: the name, logo and careers URL candidates see. It belongs to the account, so it is the same
 * whichever workspace you are in, and only the account admin (owner) can change it (the tab is hidden for everyone else).
 */
export default function CompanySettingsPage() {
  const { data: company, isLoading } = useCompany();
  const update = useUpdateCompany();
  const uploadLogo = useUploadCompanyLogo();
  const setSlugMut = useSetCareersSlug();

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugStatus, setSlugStatus] = useState<SlugStatus>('idle');
  const [loaded, setLoaded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const debounce = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (company && !loaded) {
      setName(company.name);
      setSlug(company.careersSlug ?? '');
      setLoaded(true);
    }
  }, [company, loaded]);

  useEffect(() => {
    if (!company || !loaded) return;
    const s = slug.trim().toLowerCase();
    if (!s) return setSlugStatus('idle');
    if (s === company.careersSlug) return setSlugStatus('current');
    setSlugStatus('checking');
    clearTimeout(debounce.current);
    debounce.current = setTimeout(async () => {
      try {
        const r = await checkCareersSlug(s);
        setSlugStatus(r.available ? 'available' : r.reason ? 'invalid' : 'taken');
      } catch {
        setSlugStatus('invalid');
      }
    }, 400);
    return () => clearTimeout(debounce.current);
  }, [slug, company, loaded]);

  if (isLoading || !company) return <Skeleton className="h-72 w-full" />;
  if (!company.canEdit) {
    return <p className="text-sm text-muted-foreground">Only the account admin can change company details.</p>;
  }

  const saveName = () =>
    update.mutate(
      { name: name.trim() },
      { onSuccess: () => toast.success('Company name saved'), onError: (e) => toast.error(e instanceof Error ? e.message : 'Could not save') },
    );

  const onLogoFile = (file: File | null) => {
    if (!file) return;
    if (!ALLOWED_LOGO_TYPES.includes(file.type)) return void toast.error('Please upload a PNG, JPEG, or WEBP image');
    if (file.size > MAX_LOGO_BYTES) return void toast.error('Logo must be under 1MB');
    uploadLogo.mutate(file, {
      onSuccess: () => toast.success('Company logo updated'),
      onError: (e) => toast.error(e instanceof Error ? e.message : 'Could not upload logo'),
      onSettled: () => {
        if (fileInputRef.current) fileInputRef.current.value = '';
      },
    });
  };

  const saveSlug = () =>
    setSlugMut.mutate(slug.trim().toLowerCase(), {
      onSuccess: () => {
        setSlugStatus('current');
        toast.success('Careers URL saved');
      },
      onError: (e) => toast.error(e instanceof Error ? e.message : 'Could not save URL'),
    });

  const slugHint: Record<SlugStatus, string> = {
    idle: '',
    checking: 'Checking…',
    available: 'Available',
    taken: 'Already taken',
    invalid: 'Not allowed. Use lowercase letters, numbers and hyphens',
    current: 'This is your current URL',
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle as="h2">Company</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
            This is what candidates see on your careers page, job pages and emails. It is the same for every workspace in your account, so
            renaming or re-branding a workspace never changes it. Only you, as the account admin, can edit it.
          </p>
          <Field label="Company name">
            <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} />
          </Field>
          <Field label="Company logo" hint="Optional. PNG, JPEG, or WEBP, up to 1MB.">
            <div className="flex items-center gap-3">
              {company.logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={company.logoUrl} alt="Company logo" className="size-11 rounded-md border object-contain" />
              )}
              <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-input px-3 py-2 text-sm text-muted-foreground hover:border-primary hover:text-foreground">
                <Upload className="size-4" />
                <span>{uploadLogo.isPending ? 'Uploading…' : company.logoUrl ? 'Change logo' : 'Upload logo'}</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  disabled={uploadLogo.isPending}
                  onChange={(e) => onLogoFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
          </Field>
          <Button onClick={saveName} loading={update.isPending} disabled={!name.trim() || name.trim() === company.name}>
            Save name
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle as="h2">Careers URL</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="shrink-0 text-sm text-muted-foreground">{publicConfig.appUrl}/</span>
            <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="your-company" className="max-w-[220px]" />
            <span className="shrink-0 text-sm text-muted-foreground">/careers</span>
          </div>
          {slugHint[slugStatus] && <p className="text-xs text-muted-foreground">{slugHint[slugStatus]}</p>}
          <Button size="sm" onClick={saveSlug} loading={setSlugMut.isPending} disabled={slugStatus !== 'available'}>
            Save URL
          </Button>
          <p className="text-xs text-muted-foreground">
            One careers page for the whole company, listing open roles from all your workspaces. If you change the URL, the old link keeps
            working and redirects to the new one.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
