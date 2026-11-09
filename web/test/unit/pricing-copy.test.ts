import { describe, it, expect } from 'vitest';
import { creditsLabel, planFeatures } from '../../lib/pricing';

describe('pricing credit copy', () => {
  it('shows per-month credits on the monthly view', () => {
    expect(creditsLabel('PRO', 'MONTHLY')).toBe('250 AI credits per month');
    expect(creditsLabel('MAX', 'MONTHLY')).toBe('500 AI credits per month');
  });

  it('shows the twelve-month total on the yearly view', () => {
    expect(creditsLabel('PRO', 'ANNUAL')).toBe('3,000 AI credits per year');
    expect(creditsLabel('MAX', 'ANNUAL')).toBe('6,000 AI credits per year');
  });

  it('puts the cycle-aware line in each plan list', () => {
    expect(planFeatures('PRO', 'ANNUAL')).toContain('3,000 AI credits per year');
    expect(planFeatures('MAX')).toContain('500 AI credits per month');
  });
});
