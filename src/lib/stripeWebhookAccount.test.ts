import { describe, expect, it } from 'vitest';

// Load the Deno helper at runtime without adding it to the browser typecheck.
const helperPath = '../../supabase/functions/stripe-webhook/account.ts';
const { checkoutAccountId } = await import(helperPath);

const ID = '3f2b1c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d';

describe('account that receives a paid plan', () => {
  it('is the account recorded by the app at checkout', () => {
    expect(checkoutAccountId({ metadata: { user_id: ID } })).toBe(ID);
    expect(checkoutAccountId({ metadata: {}, client_reference_id: ID })).toBe(ID);
  });

  it('is never decided by the payment e-mail', () => {
    expect(checkoutAccountId({ metadata: {}, client_reference_id: null, customer_email: 'a@b.com' } as never)).toBeNull();
    expect(checkoutAccountId({ client_reference_id: 'someone@example.com' })).toBeNull();
    expect(checkoutAccountId(null)).toBeNull();
  });
});
