import { missingBillingFields } from './billingProfile';

/**
 * Builds the Stripe Payment Link URL with the identifiers the webhook needs
 * to match the payment to the correct Orca account.
 */
export function getStripePaymentLink(user?: { id?: string; email?: string | null } | null): string | null {
  const base = import.meta.env.VITE_STRIPE_PAYMENT_LINK as string | undefined;
  if (!base) return null;

  const url = new URL(base);
  if (user?.id) url.searchParams.set('client_reference_id', user.id);
  if (user?.email) url.searchParams.set('prefilled_email', user.email);
  return url.toString();
}

/**
 * Assinante com CNPJ precisa informar o endereço de faturamento (nota fiscal).
 * O link de pagamento fixo não pede endereço, então CNPJ sempre vai pelo checkout do servidor.
 */
export function requiresBillingAddress(taxIdType?: string | null, taxId?: string | null): boolean {
  if (taxIdType === 'cnpj') return true;
  if (taxIdType === 'cpf') return false;
  return (taxId ?? '').replace(/\D/g, '').length === 14;
}

export type CheckoutRoute = 'ask_tax_id' | 'server_checkout' | 'payment_link';

/**
 * Caminho da assinatura: sem CPF/CNPJ ou sem telefone, pede os dados antes de pagar (nota fiscal);
 * CNPJ e plano anual vão pelo checkout do servidor; o resto usa o link fixo, se existir.
 */
export function checkoutRoute(o: {
  taxId?: string | null;
  taxIdType?: string | null;
  phone?: string | null;
  isAnnual: boolean;
  hasPaymentLink: boolean;
}): CheckoutRoute {
  if (missingBillingFields(o).length > 0) return 'ask_tax_id';
  if (o.isAnnual || !o.hasPaymentLink || requiresBillingAddress(o.taxIdType, o.taxId)) return 'server_checkout';
  return 'payment_link';
}
