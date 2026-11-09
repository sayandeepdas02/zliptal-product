import { describe, it, expect } from 'vitest';
import {
  creditsLabel,
  planFeatures,
  planLabel,
  lifetimeFeatures,
  LIFETIME_CREDITS_LABEL,
  LIFETIME_PRICE,
  LIFETIME_TAGLINE,
} from '../../lib/pricing';

describe('pricing credit copy', () => {
  it('shows per-month credits on the monthly view', () => {
    expect(creditsLabel('PRO', 'MONTHLY')).toBe('250 AI credits per month');
    expect(creditsLabel('MAX', 'MONTHLY')).toBe('500 AI credits per month');
  });

  it('shows the twelve-month total on the yearly view', () => {
    expect(creditsLabel('PRO', 'ANNUAL')).toBe('3,000 AI credits per year');
    expect(creditsLabel('MAX', 'ANNUAL')).toBe('6,000 AI credits per year');
  });

  it('describes Lifetime as a one-time 10,000-credit grant at a fixed price', () => {
    expect(LIFETIME_PRICE).toBe(399);
    expect(LIFETIME_CREDITS_LABEL).toBe('10,000 AI credits');
    expect(lifetimeFeatures()).toEqual(['Everything in Max', '10,000 AI credits', 'First access to new features', 'Pay once and use for lifetime']);
    expect(LIFETIME_TAGLINE).toBe('Only for the first 1,000 users');
    expect(planLabel({ plan: 'MAX', lifetime: true })).toBe('Lifetime');
    expect(planLabel({ plan: 'MAX', lifetime: false })).toBe('Max');
  });

  it('puts the cycle-aware line in each plan list', () => {
    expect(planFeatures('PRO', 'ANNUAL')).toContain('3,000 AI credits per year');
    expect(planFeatures('MAX')).toContain('500 AI credits per month');
  });
});
