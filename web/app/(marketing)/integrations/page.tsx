import type { Metadata } from 'next';
import { publicConfig } from '@/lib/config';
import { SCHEMA_IDS, faqJsonLd, jsonLdScript, publicPageMetadata } from '@/lib/seo';
import { cn } from '@/lib/utils';
import { Appear, Reveal } from '@/components/marketing/landing/motion';
import { GradientButton, GridBackdrop, Pill, SectionHeader, TYPE } from '@/components/marketing/landing/primitives';
import { FaqSection } from '@/components/marketing/landing/faq-section';
import { BRAND, CONTACT_EMAIL } from '@/components/marketing/landing/content';
import { IntegrationsDirectory } from '@/components/marketing/integrations/directory';
import { EVENT_GROUPS, INTEGRATIONS } from '@/components/marketing/integrations/data';

const available = INTEGRATIONS.filter((i) => i.status === 'available');

const description = `${BRAND} sends events to your own tools with webhooks, embeds your job board on your own site and works with your email. See what’s live and what’s planned.`;

export const metadata: Metadata = publicPageMetadata({
  title: 'Integrations: calendar, email and webhooks',
  description,
  path: '/integrations',
  ownImage: true,
  siteName: BRAND,
});

const FAQ_ITEMS = [
  { q: 'Which integrations are available today?', a: `${BRAND} works with candidate email, embeds your careers page on your own site, and sends events to your endpoint with outbound webhooks. Bulk import brings candidates and jobs in from a CSV file, and sourcing contacts export to CSV.` },
  { q: 'Does Zliptal sync with Google Calendar?', a: 'You can connect your Google account, but interviews do not create calendar events or Meet links yet. For now you add the meeting link yourself. Automatic calendar events are planned.' },
  { q: 'Do you integrate with Outlook, Slack or Zapier?', a: 'Not yet. They are on our list and marked Planned on this page. Tell us which one you need and it helps us decide what to build first.' },
  { q: 'Does Zliptal post to LinkedIn automatically?', a: 'No. You can mark a job as posted to LinkedIn so your team can see where it is live, but posting is manual.' },
  { q: 'Which plan do webhooks need?', a: 'Outbound webhooks are included on Pro and Max. Admins set them up under Settings, then Webhooks.' },
  { q: 'How do I request an integration?', a: `Email ${CONTACT_EMAIL} with the tool you use and how you’d like it to work with ${BRAND}.` },
];

const requestHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`${BRAND} integration request`)}`;

const jsonLd = {
  '@graph': [
    {
      '@type': 'CollectionPage',
      '@id': `${publicConfig.appUrl}/integrations#webpage`,
      name: `${BRAND} integrations`,
      url: `${publicConfig.appUrl}/integrations`,
      description,
      isPartOf: { '@id': SCHEMA_IDS.website },
      // Only live integrations are listed; planned ones are never claimed in structured data.
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: available.map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: i.name, description: i.line })),
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: publicConfig.appUrl },
        { '@type': 'ListItem', position: 2, name: 'Integrations', item: `${publicConfig.appUrl}/integrations` },
      ],
    },
    faqJsonLd(FAQ_ITEMS),
  ],
};

/** Integrations: what connects to Zliptal today, what's planned, how to build on it, and how to ask for more. */
export default function IntegrationsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      <header className="relative px-5 pb-[40px] pt-[140px] tablet:px-[50px] tablet:pb-[50px] tablet:pt-[200px] desktop:px-[70px]">
        <GridBackdrop />
        <Appear className="relative mx-auto flex max-w-[760px] flex-col items-center text-center">
          <Pill>Integrations</Pill>
          <h1 className={cn('mt-2.5 text-balance text-black', TYPE.h2)}>Connect {BRAND} to the tools you use</h1>
          <p className={cn('mt-6 max-w-[560px] text-pretty text-lp-gray-700', TYPE.body)}>
            {available.length} integrations are live today. The rest are on the way, and they’re clearly marked.
          </p>
        </Appear>
      </header>

      <section className="px-5 pb-[70px] tablet:px-[50px] tablet:pb-[100px] desktop:px-[70px]" aria-labelledby="directory">
        <h2 id="directory" className="sr-only">All integrations</h2>
        <IntegrationsDirectory />
      </section>

      <section className="bg-lp-gray-50 px-5 py-[70px] tablet:px-[50px] tablet:py-[100px] desktop:px-[70px]" aria-labelledby="build">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-10">
          <Reveal>
            <SectionHeader
              pill="Developers"
              title="Build your own with webhooks"
              lead="Webhooks send an event to your endpoint when something happens in your hiring pipeline. Included on Pro and Max."
            />
          </Reveal>
          <ul className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-3">
            {EVENT_GROUPS.map(({ group, events }) => (
              <li key={group} className="rounded-[15px] bg-white p-5 shadow-[2px_2px_10px_rgba(0,0,0,0.04)]">
                <h3 className="font-manrope text-[16px] font-semibold text-black">{group}</h3>
                <ul className="mt-3 flex flex-col gap-1.5">
                  {events.map((e) => (
                    <li key={e}>
                      <code className="text-[13px] text-lp-gray-700">{e}</code>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <p className={cn('text-center text-lp-gray-600', TYPE.body)}>
            Each delivery is signed with HMAC SHA-256 so you can verify it came from Zliptal. Admins add endpoints, send test events and read delivery logs under Settings, then Webhooks.
          </p>
        </div>
      </section>

      <section className="px-5 py-[70px] tablet:px-[50px] tablet:py-[100px] desktop:px-[70px]" aria-labelledby="request">
        <div className="mx-auto flex max-w-[680px] flex-col items-center gap-5 rounded-[15px] bg-lp-blue-50 px-6 py-10 text-center">
          <h2 id="request" className="font-manrope text-[24px] font-semibold leading-8 tracking-[-0.02em] text-black">
            Need something we don’t have yet?
          </h2>
          <p className="max-w-[460px] text-pretty text-[16px] leading-[26px] text-lp-gray-800">
            Tell us the tool and how you’d use it. We read every request and it shapes what we build next.
          </p>
          <GradientButton href={requestHref}>Request an integration</GradientButton>
        </div>
      </section>

      <FaqSection items={FAQ_ITEMS} title="Integration questions" lead="What works with Zliptal today." />
    </>
  );
}
