/**
 * Dados que a Orca precisa de quem paga a assinatura para emitir a nota fiscal:
 * CPF ou CNPJ e telefone de contato.
 */

/** Só os dígitos do telefone brasileiro, sem o 55 do país. */
export function normalizePhone(raw?: string | null): string {
  const digits = (raw ?? '').replace(/\D/g, '');
  return (digits.length === 12 || digits.length === 13) && digits.startsWith('55') ? digits.slice(2) : digits;
}

/** DDD + número: 10 dígitos (fixo) ou 11 (celular). */
export function isValidPhone(raw?: string | null): boolean {
  return /^[1-9]\d{9,10}$/.test(normalizePhone(raw));
}

export function isValidContactEmail(raw?: string | null): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((raw ?? '').trim());
}

export type BillingField = 'taxId' | 'phone';

/** Quais dados da nota fiscal ainda faltam no cadastro. */
export function missingBillingFields(p: { taxId?: string | null; phone?: string | null }): BillingField[] {
  const missing: BillingField[] = [];
  if (!(p.taxId ?? '').trim()) missing.push('taxId');
  if (!isValidPhone(p.phone)) missing.push('phone');
  return missing;
}

/**
 * Assinante que já paga e está com o cadastro incompleto vê o aviso pedindo os dados.
 * Equipe (admin) e contas sem assinatura paga nunca veem.
 */
export function shouldPromptBillingData(s: {
  isAdmin: boolean;
  ready: boolean;
  isPaid: boolean;
  hasStripeSubscription: boolean;
  taxId?: string | null;
  phone?: string | null;
}): boolean {
  if (s.isAdmin || !s.ready || !s.isPaid || !s.hasStripeSubscription) return false;
  return missingBillingFields(s).length > 0;
}

export function formatTaxId(raw?: string | null): string {
  const d = (raw ?? '').replace(/\D/g, '');
  if (d.length === 11) return d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  if (d.length === 14) return d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  return raw ?? '';
}

export function formatPhone(raw?: string | null): string {
  const d = normalizePhone(raw);
  if (d.length === 11) return d.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  if (d.length === 10) return d.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  return raw ?? '';
}
