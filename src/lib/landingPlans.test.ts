import { describe, expect, it } from 'vitest';
import { findLandingPaidPlans } from './landingPlans';

const free = { id: 'free', is_starter: true, interval: 'month' };
const monthly = { id: 'monthly', is_starter: false, interval: 'month' };
const annual = { id: 'annual', is_starter: false, interval: 'year' };

describe('findLandingPaidPlans', () => {
  it('uses the monthly paid plan even when the annual plan comes first', () => {
    expect(findLandingPaidPlans([free, annual, monthly])).toEqual({
      premiumPlan: monthly,
      annualPlan: annual,
    });
  });

  it('falls back to the first paid plan when there is no monthly plan', () => {
    expect(findLandingPaidPlans([free, annual])).toEqual({
      premiumPlan: annual,
      annualPlan: annual,
    });
  });

  it('returns no annual plan when only monthly billing exists', () => {
    expect(findLandingPaidPlans([free, monthly])).toEqual({
      premiumPlan: monthly,
      annualPlan: undefined,
    });
  });
});
