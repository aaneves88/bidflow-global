// The billing portal may only be opened for a Stripe customer already linked
// to the signed-in account by the payment webhook. The account e-mail is never
// used to find a customer: sign-up does not prove ownership of an address.
export function linkedCustomerId(
  rows: { stripe_customer_id?: string | null }[] | null | undefined,
): string | null {
  for (const row of rows ?? []) {
    const id = (row?.stripe_customer_id ?? "").trim();
    if (/^cus_[A-Za-z0-9]+$/.test(id)) return id;
  }
  return null;
}
