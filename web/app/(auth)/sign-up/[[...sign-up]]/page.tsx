import type { Metadata } from 'next';
import { SignUp } from '@clerk/nextjs';
import { noIndexMetadata } from '@/lib/seo';
import { safeNextPath } from '@/lib/safe-path';
import { AuthShell, clerkAppearance } from '@/components/marketing/auth-shell';
import { GoogleTag } from '@/components/marketing/google-tag';

export const metadata: Metadata = { title: 'Sign up', ...noIndexMetadata };

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; email?: string }>;
}) {
  const params = await searchParams;
  const next = safeNextPath(params.next);

  return (
    <AuthShell>
      <SignUp
        appearance={clerkAppearance}
        {...(next ? { forceRedirectUrl: next } : {})}
        {...(params.email ? { initialValues: { emailAddress: params.email } } : {})}
      />
      {/* `next` and `email` can carry an invite token or an address, which Google must not receive. */}
      {!params.next && !params.email && <GoogleTag />}
    </AuthShell>
  );
}
