'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/hooks/use-session';
import { WorkspaceProvider } from '@/components/providers/workspace-provider';
import { Sidebar, MobileNav } from '@/components/layout/sidebar';
import { PageSpinner } from '@/components/ui/spinner';
import { CommandMenu } from '@/components/command-menu';
import { SubscriptionGate } from '@/components/billing/subscription-gate';
import { CreditsProvider } from '@/components/billing/credits-provider';

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, isLoading } = useSession();

  useEffect(() => {
    if (session?.needsOnboarding) router.replace('/onboarding');
    else if (!isLoading && !session) router.replace('/sign-in');
  }, [session, isLoading, router]);

  if (isLoading || !session || session.needsOnboarding) return <PageSpinner label="Loading…" />;

  return (
    <WorkspaceProvider session={session}>
      <CreditsProvider>
      <div className="flex min-h-screen flex-col lg:flex-row">
        <Sidebar />
        <MobileNav />
        <div className="min-w-0 flex-1 bg-muted/20">
          <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
            <SubscriptionGate>{children}</SubscriptionGate>
          </main>
        </div>
      </div>
      <CommandMenu />
      </CreditsProvider>
    </WorkspaceProvider>
  );
}
