import { LIFETIME_PRICE, PLAN_PRICING } from '@/lib/pricing';

/** Fills `{pro}`, `{max}` (live monthly prices, "$39") and `{lifetime}` ("$399") in comparison copy. */
export function fill(text: string): string {
  return text
    .replace(/\{pro\}/g, `$${PLAN_PRICING.PRO.monthly}`)
    .replace(/\{max\}/g, `$${PLAN_PRICING.MAX.monthly}`)
    .replace(/\{lifetime\}/g, `$${LIFETIME_PRICE}`);
}
