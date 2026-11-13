import type { Metadata } from 'next';
import { publicConfig } from '@/lib/config';
import { LIFETIME_PRICE, lifetimeFeatures, planFeatures, PLAN_LABELS, PLAN_PRICING } from '@/lib/pricing';
import { SCHEMA_IDS, faqJsonLd, jsonLdScript, publicPageMetadata } from '@/lib/seo';
import { PricingSection } from '@/components/marketing/landing/pricing-section';
import { FaqSection } from '@/components/marketing/landing/faq-section';
import { BRAND, FAQ, PRICING_COPY } from '@/components/marketing/landing/content';

export const metadata: Metadata = publicPageMetadata({
  title: 'Pricing: Pro, Max and Lifetime plans',
  description: `Zliptal pricing: Pro at $${PLAN_PRICING.PRO.monthly}/month, Max at $${PLAN_PRICING.MAX.monthly}/month, or Lifetime at $${LIFETIME_PRICE} once, with unlimited jobs, candidates and team members.`,
  path: '/pricing',
  ownImage: true,
  siteName: BRAND,
});

const plans = (['PRO', 'MAX'] as const).map((plan) => ({
  '@type': 'Offer',
  name: `${BRAND} ${PLAN_LABELS[plan]}`,
  description: planFeatures(plan).join(', '),
  priceCurrency: 'USD',
  price: PLAN_PRICING[plan].monthly,
  url: `${publicConfig.appUrl}/pricing`,
}));

/** Lifetime: a single payment, so a plain Offer at its one-time price. */
const lifetimeOffer = {
  '@type': 'Offer',
  name: `${BRAND} Lifetime`,
  description: lifetimeFeatures().join(', '),
  priceCurrency: 'USD',
  price: LIFETIME_PRICE,
  url: `${publicConfig.appUrl}/pricing`,
};

const jsonLd = {
  '@graph': [
    {
      '@type': 'SoftwareApplication',
      '@id': SCHEMA_IDS.software,
      name: BRAND,
      url: publicConfig.appUrl,
      publisher: { '@id': SCHEMA_IDS.organization },
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      offers: [...plans, lifetimeOffer],
    },
    faqJsonLd(FAQ.items),
  ],
};

/** Public pricing page: the landing's plan cards, then the FAQ. Prices come from lib/pricing. */
export default function PricingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      <PricingSection titleAs="h1" title={PRICING_COPY.pageTitle} className="pt-[140px] tablet:pt-[200px]" />
      <FaqSection />
    </>
  );
}
