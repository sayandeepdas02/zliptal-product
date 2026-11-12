'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { planFeatures, PLAN_LABELS, PLAN_PRICING, PLAN_TAGLINE, maxAnnualDiscount } from '@/lib/pricing';
import { NumberTicker } from '@/components/ui/number-ticker';
import { Reveal } from './motion';
import { GRADIENT, SectionHeader, TYPE } from './primitives';
import { PRICING_COPY } from './content';
import { CardButton, CardShell, FeatureList } from './plan-card-parts';
import type { PlanCardAction } from './plan-card-parts';
import { LifetimeCard } from './lifetime-card';

export type { PlanCardAction } from './plan-card-parts';
export { LifetimeCard } from './lifetime-card';

type Plan = 'PRO' | 'MAX';

/**
 * One plan as the landing page shows it. The dashboard's pricing pages reuse it with their own
 * `action` and `reveal={false}`, since the app doesn't animate content in on scroll.
 */
export function PlanCard({
  plan,
  yearly,
  action = { label: 'Get Started', href: '/sign-up' },
  reveal = true,
  className,
}: {
  plan: Plan;
  yearly: boolean;
  action?: PlanCardAction;
  reveal?: boolean;
  className?: string;
}) {
  const max = plan === 'MAX';
  const price = yearly ? PLAN_PRICING[plan].annual : PLAN_PRICING[plan].monthly;
  const period = yearly ? 'yearly' : 'month';

  const content = (
    <>
      {/* Top: price panel, tagline and CTA on a raised block. */}
      <div className="flex flex-col gap-[23px] rounded-[27px] p-[18px] shadow-[2px_2px_10px_rgba(0,0,0,0.04)]">
        <div
          className={cn(
            'flex flex-col gap-[55px] rounded-[19px] p-[18px]',
            max ? cn(GRADIENT, 'text-white') : 'bg-lp-gray-100 text-black',
          )}
        >
          <div className="flex items-center gap-2.5">
            <span className={cn('rounded-[20px] bg-white px-3 py-[3px] text-black', TYPE.pill)}>{PLAN_LABELS[plan]}</span>
            {max && <span className={cn('text-white', TYPE.pill)}>Most Popular</span>}
          </div>
          <p className="flex items-baseline">
            {/* The number counts between prices, so assistive tech reads the settled price instead. */}
            <span className="sr-only">{`$${price}/${period}`}</span>
            <span aria-hidden className={TYPE.h2}>
              $
              {/* Counts from the old price on the Monthly/Yearly switch. Digits stay tabular only
                  while counting (no jitter) and use the font's own figures at rest (Framer's widths). */}
              <NumberTicker
                value={price}
                startValue={price}
                className="normal-nums tracking-[inherit] text-inherit data-[counting]:tabular-nums"
              />
            </span>
            <span aria-hidden className={TYPE.per}>/{period}</span>
          </p>
        </div>

        <p className={cn('px-3 pb-[17px] text-black', TYPE.label)}>{PLAN_TAGLINE[plan]}</p>

        <CardButton
          action={action}
          className={max ? cn(GRADIENT, 'text-white') : 'bg-[linear-gradient(180deg,#f6f6f6_0%,#eeeeee_100%)] text-black'}
        />
      </div>

      {/* Bottom: what the plan includes. */}
      <FeatureList items={planFeatures(plan, yearly ? 'ANNUAL' : 'MONTHLY')} />
    </>
  );

  const cardClass = cn('flex w-full flex-col gap-2.5 rounded-[27px] bg-white shadow-[2px_2px_10px_rgba(0,0,0,0.04)]', className);
  return (
    <CardShell reveal={reveal} className={cardClass}>
      {content}
    </CardShell>
  );
}

/** The Monthly/Yearly switch above the plan cards. */
export function BillingSwitch({
  yearly,
  onChange,
  className,
}: {
  yearly: boolean;
  onChange: (yearly: boolean) => void;
  className?: string;
}) {
  const label = (active: boolean) => cn('transition-colors', TYPE.label, active ? 'text-black' : 'text-lp-gray-500');

  return (
    <div className={cn('flex items-center gap-[15px]', className)}>
      <button type="button" onClick={() => onChange(false)} className={label(!yearly)}>
        Monthly
      </button>
      <button
        type="button"
        role="switch"
        aria-checked={yearly}
        aria-label="Bill yearly"
        onClick={() => onChange(!yearly)}
        className={cn(
          'relative h-[21px] w-[45px] shrink-0 rounded-[30px] p-[3px] outline-none focus-visible:ring-2 focus-visible:ring-lp-blue-400 focus-visible:ring-offset-2',
          GRADIENT,
        )}
      >
        <span
          className={cn(
            'block size-[15px] rounded-full bg-white transition-transform duration-[400ms] ease-[cubic-bezier(0.25,1.05,0.4,1)] motion-reduce:transition-none',
            'shadow-[0.12px_0.6px_0.61px_-1.25px_rgba(0,0,0,0.18),0.46px_2.29px_2.33px_-2.5px_rgba(0,0,0,0.16),2px_10px_10.2px_-3.75px_rgba(0,0,0,0.06)]',
            yearly && 'translate-x-6',
          )}
        />
      </button>
      <button type="button" onClick={() => onChange(true)} className={label(yearly)}>
        Yearly (Save up to {maxAnnualDiscount()}%)
      </button>
    </div>
  );
}

/**
 * Pricing: Monthly/Yearly switch over the Pro and Max cards, then the gold Lifetime card
 * (a fixed one-time price the switch never changes). Prices come from lib/pricing.
 */
export function PricingSection({
  titleAs = 'h2',
  title = PRICING_COPY.title,
  className,
}: { titleAs?: 'h1' | 'h2'; title?: string; className?: string } = {}) {
  const [yearly, setYearly] = useState(false);

  return (
    <section id="pricing" className={cn(
        'scroll-mt-5 bg-white px-5 py-[70px] tablet:scroll-mt-0 tablet:px-[50px] tablet:py-[100px] desktop:px-[70px]',
        className,
      )}
    >
      <div className="mx-auto flex max-w-[1300px] flex-col items-center">
        <Reveal className="w-full">
          {/* Framer fixes this heading group at 106px; the two-line H2 on
              tablet and phone overflows it rather than pushing the lead down. */}
          <SectionHeader
            pill={PRICING_COPY.pill}
            titleAs={titleAs}
            title={title}
            headingClassName="h-[106px]"
            titleClassName="max-w-[65%]"
            lead={
              <>
                {PRICING_COPY.lead[0]}
                <br />
                {PRICING_COPY.lead[1]}
              </>
            }
          />
        </Reveal>

        <BillingSwitch yearly={yearly} onChange={setYearly} className="mt-10" />

        <div className="mt-10 flex w-full flex-col items-center gap-5 desktop:grid desktop:grid-cols-3 desktop:items-stretch">
          <PlanCard plan="PRO" yearly={yearly} className="tablet:w-[55%] desktop:w-full" />
          <PlanCard plan="MAX" yearly={yearly} className="tablet:w-[55%] desktop:w-full" />
          <LifetimeCard className="tablet:w-[55%] desktop:w-full" />
        </div>
      </div>
    </section>
  );
}
