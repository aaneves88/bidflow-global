type LandingPlan = {
  is_starter: boolean | null;
  interval: string | null;
};

/** Selects the monthly paid plan for the main card, with the annual plan alongside it. */
export function findLandingPaidPlans<T extends LandingPlan>(plans: T[]) {
  const paidPlans = plans.filter((plan) => !plan.is_starter);

  return {
    premiumPlan: paidPlans.find((plan) => plan.interval === 'month') ?? paidPlans[0],
    annualPlan: paidPlans.find((plan) => plan.interval === 'year'),
  };
}
