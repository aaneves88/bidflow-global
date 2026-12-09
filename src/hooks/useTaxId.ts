import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { normalizePixKey } from '@/lib/pix';
import { normalizePhone } from '@/lib/billingProfile';

export type TaxIdType = 'cpf' | 'cnpj';

export interface TaxIdState {
  taxId: string | null;
  taxIdType: TaxIdType | null;
  phone?: string | null;
  billingEmail?: string | null;
}

/** Documento fiscal (CPF/CNPJ) do perfil — trava anti-abuso do plano grátis. */
export function useTaxId() {
  const { user } = useAuth();

  return useQuery<TaxIdState>({
    queryKey: ['tax-id', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('tax_id, tax_id_type, phone, billing_email')
        .eq('id', user!.id)
        .maybeSingle();
      if (error) throw error;
      return {
        taxId: (data as any)?.tax_id ?? null,
        taxIdType: ((data as any)?.tax_id_type as TaxIdType) ?? null,
        phone: (data as any)?.phone ?? null,
        billingEmail: (data as any)?.billing_email ?? null,
      };
    },
  });
}

export class DuplicateTaxIdError extends Error {}

export function useSaveTaxId() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taxId, taxIdType, phone, billingEmail }: {
      taxId: string; taxIdType: TaxIdType; phone?: string; billingEmail?: string;
    }) => {
      const normalized = normalizePixKey(taxId, taxIdType);
      // Telefone e e-mail de contato só são gravados quando o formulário os envia.
      const contact: Record<string, string> = {};
      if (phone !== undefined) contact.phone = normalizePhone(phone);
      if (billingEmail !== undefined) contact.billing_email = billingEmail.trim().toLowerCase();
      const { error } = await supabase
        .from('profiles')
        .update({ tax_id: normalized, tax_id_type: taxIdType, ...contact } as any)
        .eq('id', user!.id);
      if (error) {
        if ((error as any).code === '23505') throw new DuplicateTaxIdError(error.message);
        throw error;
      }
      return { taxId: normalized, taxIdType, phone: contact.phone ?? null, billingEmail: contact.billing_email ?? null };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tax-id', user?.id] });
    },
  });
}
