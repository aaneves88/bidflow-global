import { describe, expect, it } from 'vitest';
import { isValidPhone, missingBillingFields, normalizePhone, shouldPromptBillingData } from './billingProfile';

// Regra da nota fiscal: quem paga precisa ter CPF/CNPJ e telefone no cadastro.
describe('dados para nota fiscal', () => {
  it('aceita telefone com DDD, com ou sem o 55', () => {
    expect(isValidPhone('(48) 99999-1234')).toBe(true);
    expect(isValidPhone('+55 48 3333-1234')).toBe(true);
    expect(normalizePhone('+55 (48) 99999-1234')).toBe('48999991234');
  });

  it('recusa telefone sem DDD ou vazio', () => {
    expect(isValidPhone('99999-1234')).toBe(false);
    expect(isValidPhone('')).toBe(false);
    expect(isValidPhone(null)).toBe(false);
  });

  it('aponta o que falta no cadastro', () => {
    expect(missingBillingFields({ taxId: null, phone: null })).toEqual(['taxId', 'phone']);
    expect(missingBillingFields({ taxId: '07103152950', phone: null })).toEqual(['phone']);
    expect(missingBillingFields({ taxId: '07103152950', phone: '48999991234' })).toEqual([]);
  });
});

describe('aviso para assinante com cadastro incompleto', () => {
  const paying = { isAdmin: false, ready: true, isPaid: true, hasStripeSubscription: true };

  it('aparece para quem paga e está sem telefone ou sem documento', () => {
    expect(shouldPromptBillingData({ ...paying, taxId: '07103152950', phone: null })).toBe(true);
    expect(shouldPromptBillingData({ ...paying, taxId: null, phone: '48999991234' })).toBe(true);
  });

  it('não aparece com o cadastro completo', () => {
    expect(shouldPromptBillingData({ ...paying, taxId: '07103152950', phone: '48999991234' })).toBe(false);
  });

  it('não aparece para conta gratuita, cortesia ou equipe', () => {
    expect(shouldPromptBillingData({ ...paying, isPaid: false, taxId: null, phone: null })).toBe(false);
    expect(shouldPromptBillingData({ ...paying, hasStripeSubscription: false, taxId: null, phone: null })).toBe(false);
    expect(shouldPromptBillingData({ ...paying, isAdmin: true, taxId: null, phone: null })).toBe(false);
  });
});
