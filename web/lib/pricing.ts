import type { WorkspacePlan, BillingCycle } from '@/lib/shared';
import { PLAN_CREDIT_ALLOWANCE, LIFETIME_OFFER } from '@/lib/shared';

/** Human labels for each plan. */
export const PLAN_LABELS: Record<WorkspacePlan, string> = {
  FREE: 'Free',
  PRO: 'Pro',
  MAX: 'Max',
};

/** Purchasable plans and their prices (USD). Single source of truth for every pricing surface. */
export const PLAN_PRICING: Record<'PRO' | 'MAX', { monthly: number; annual: number }> = {
  PRO: { monthly: 39, annual: 199 },
  MAX: { monthly: 59, annual: 299 },
};

/** Percentage saved by paying annually vs 12× monthly, per plan (rounded). */
export function annualDiscount(plan: 'PRO' | 'MAX'): number {
  const { monthly, annual } = PLAN_PRICING[plan];
  return Math.round((1 - annual / (monthly * 12)) * 100);
}

/** The best annual saving across plans, for the billing-cycle toggle ("Save up to 58%"). */
export function maxAnnualDiscount(): number {
  return Math.max(annualDiscount('PRO'), annualDiscount('MAX'));
}

/** The one-time Lifetime price (USD). Fixed: the Monthly/Yearly switch never changes it. */
export const LIFETIME_PRICE = LIFETIME_OFFER.priceUsd;

/** Launch-offer line under the Lifetime price. Marketing copy; nothing enforces the cap. */
export const LIFETIME_TAGLINE = `Only for the ${LIFETIME_OFFER.spotsLabel}`;

/** "10,000 AI credits" — the Lifetime grant, given once (not monthly). */
export const LIFETIME_CREDITS_LABEL = `${LIFETIME_OFFER.credits.toLocaleString('en-US')} AI credits`;

/** What Lifetime includes. It builds on Max, so it opens with "Everything in Max". */
export function lifetimeFeatures(): string[] {
  return [
    'Everything in Max',
    LIFETIME_CREDITS_LABEL,
    'First access to new features',
    'Pay once and use for lifetime',
  ];
}

/** Tooltips on Lifetime feature lines, keyed by the line's text. */
export const LIFETIME_FEATURE_INFO: Record<string, string> = {
  'Everything in Max': 'Has all features and Most Recommended Plan',
};

/** A plan's display name, aware of Lifetime (which is the MAX plan bought once). */
export function planLabel(status: { plan: WorkspacePlan; lifetime?: boolean | null }): string {
  return status.lifetime ? 'Lifetime' : PLAN_LABELS[status.plan];
}

/** Compact price label for a plan + cycle, e.g. "$39/mo" or "$199/yr". */
export function priceLabel(plan: WorkspacePlan, cycle: BillingCycle): string {
  if (plan === 'FREE') return '$0';
  const p = PLAN_PRICING[plan];
  return cycle === 'ANNUAL' ? `$${p.annual}/yr` : `$${p.monthly}/mo`;
}

export const PLAN_TAGLINE: Record<'PRO' | 'MAX', string> = {
  PRO: 'Perfect For Small Teams',
  MAX: 'For growing teams and startups',
};

/**
 * The AI credit line for a plan + billing cycle. Credits are granted monthly on every plan, yearly
 * included, so the yearly view shows the twelve-month total ("3,000 AI credits per year").
 */
export function creditsLabel(plan: 'PRO' | 'MAX', cycle: BillingCycle): string {
  const monthly = PLAN_CREDIT_ALLOWANCE[plan];
  return cycle === 'ANNUAL'
    ? `${(monthly * 12).toLocaleString('en-US')} AI credits per year`
    : `${monthly.toLocaleString('en-US')} AI credits per month`;
}

/**
 * What each plan includes, as listed on every pricing surface. Max builds on
 * Pro, so its list opens with "Everything in Pro" and adds only what's new.
 */
export function planFeatures(plan: 'PRO' | 'MAX', cycle: BillingCycle = 'MONTHLY'): string[] {
  return plan === 'PRO'
    ? [
        'Job board',
        'Applicant Tracking System (ATS)',
        'Custom Careers Page',
        'Analytics',
        creditsLabel('PRO', cycle),
        'Unlimited Team Members',
        'Unlimited Candidates',
      ]
    : [
        'Everything in Pro',
        'Talent Sourcing (TalentGPT / Outbound)',
        'Candidate Referrals',
        creditsLabel('MAX', cycle),
        'Priority support',
      ];
}
