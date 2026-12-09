import { describe, expect, it } from 'vitest';
import { checkoutRoute, requiresBillingAddress } from './stripeCheckout';
import { billingAddressCollection } from '../../supabase/functions/stripe-create-checkout/billing';

// Regra da nota fiscal: endereço obrigatório só para quem assina com CNPJ.
describe('endereço de faturamento na assinatura', () => {
  it('exige endereço quando o assinante informou CNPJ', () => {
    expect(billingAddressCollection('cnpj', '12345678000195')).toBe('required');
    expect(requiresBillingAddress('cnpj', '12345678000195')).toBe(true);
  });

  it('não exige endereço quando o assinante informou CPF', () => {
    expect(billingAddressCollection('cpf', '12345678909')).toBe('auto');
    expect(requiresBillingAddress('cpf', '12345678909')).toBe(false);
  });

  it('não exige endereço de quem ainda não informou documento', () => {
    expect(billingAddressCollection(null, null)).toBe('auto');
    expect(requiresBillingAddress(null, null)).toBe(false);
  });

  it('trata documento de 14 dígitos sem tipo como CNPJ', () => {
    expect(billingAddressCollection(null, '12.345.678/0001-95')).toBe('required');
    expect(requiresBillingAddress(undefined, '12.345.678/0001-95')).toBe(true);
  });
});

// Regra da nota fiscal: ninguém paga sem ter informado CPF ou CNPJ.
describe('caminho da assinatura', () => {
  it('pede o documento antes de pagar quando não há CPF nem CNPJ', () => {
    expect(checkoutRoute({ taxId: null, taxIdType: null, isAnnual: false, hasPaymentLink: true })).toBe('ask_tax_id');
    expect(checkoutRoute({ taxId: '', taxIdType: null, isAnnual: true, hasPaymentLink: true })).toBe('ask_tax_id');
  });

  it('manda CNPJ para o checkout que pede endereço, mesmo no plano mensal', () => {
    expect(
      checkoutRoute({ taxId: '12345678000195', phone: '48999991234', taxIdType: 'cnpj', isAnnual: false, hasPaymentLink: true }),
    ).toBe('server_checkout');
  });

  it('mantém o link fixo para CPF no plano mensal', () => {
    expect(
      checkoutRoute({ taxId: '12345678909', phone: '48999991234', taxIdType: 'cpf', isAnnual: false, hasPaymentLink: true }),
    ).toBe('payment_link');
  });
});

// Regra da nota fiscal: telefone também é obrigatório antes de pagar.
describe('telefone antes de pagar', () => {
  it('pede os dados quando há documento mas falta telefone', () => {
    expect(
      checkoutRoute({ taxId: '12345678909', taxIdType: 'cpf', phone: null, isAnnual: false, hasPaymentLink: true }),
    ).toBe('ask_tax_id');
  });
});
