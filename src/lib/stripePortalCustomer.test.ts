import { describe, expect, it } from 'vitest';

// Load the Deno helper at runtime without adding it to the browser typecheck.
const helperPath = '../../supabase/functions/stripe-portal/customer.ts';
const { linkedCustomerId } = await import(helperPath);

describe('billing portal customer', () => {
  it('uses the customer linked to the account, most recent first', () => {
    expect(linkedCustomerId([{ stripe_customer_id: 'cus_New123' }, { stripe_customer_id: 'cus_Old456' }])).toBe('cus_New123');
  });

  it('opens no portal for an account with no linked customer', () => {
    expect(linkedCustomerId([])).toBeNull();
    expect(linkedCustomerId(null)).toBeNull();
    expect(linkedCustomerId([{ stripe_customer_id: null }, { stripe_customer_id: '' }])).toBeNull();
  });

  it('ignores values that are not Stripe customer ids', () => {
    expect(linkedCustomerId([{ stripe_customer_id: 'someone@example.com' }])).toBeNull();
  });
});
