'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useWorkspace } from '@/components/providers/workspace-provider';

const TABS = [
  { href: '/app/settings', label: 'General', exact: true },
  // The company's public identity belongs to the account, so only its admin (owner) sees this tab.
  { href: '/app/settings/company', label: 'Company', ownerOnly: true },
  { href: '/app/settings/members', label: 'Members' },
  { href: '/app/settings/scorecards', label: 'Scorecards' },
  { href: '/app/settings/integrations', label: 'Integrations' },
  { href: '/app/settings/data-requests', label: 'Data requests' },
  { href: '/app/settings/webhooks', label: 'Webhooks' },
  { href: '/app/settings/developers', label: 'Developers' },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { currentWorkspace } = useWorkspace();
  const tabs = TABS.filter((t) => !('ownerOnly' in t) || currentWorkspace.isAccountOwner);
  return (
    <div className="space-y-6">
      <h1 className="text-page-title">Settings</h1>
      <div className="flex items-center gap-1 border-b border-border">
        {tabs.map((t) => {
          const active = 'exact' in t && t.exact ? pathname === t.href : pathname.startsWith(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              className={cn(
                '-mb-px border-b-2 px-3 py-2 text-sm font-medium transition-colors',
                active
                  ? 'border-primary text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              {t.label}
            </Link>
          );
        })}
      </div>
      <div className="max-w-2xl">{children}</div>
    </div>
  );
}
