// Regra de nota fiscal: quem assina com CNPJ precisa informar o endereço de
// faturamento no checkout; com CPF (ou sem documento) o endereço não é exigido.

export function isCnpj(taxIdType?: string | null, taxId?: string | null): boolean {
  if (taxIdType === "cnpj") return true;
  if (taxIdType === "cpf") return false;
  return (taxId ?? "").replace(/\D/g, "").length === 14;
}

export function billingAddressCollection(
  taxIdType?: string | null,
  taxId?: string | null,
): "required" | "auto" {
  return isCnpj(taxIdType, taxId) ? "required" : "auto";
}
