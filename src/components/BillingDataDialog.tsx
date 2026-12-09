import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ReceiptText } from 'lucide-react';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { isValidPixKey } from '@/lib/pix';
import { formatPhone, formatTaxId, isValidContactEmail, isValidPhone } from '@/lib/billingProfile';
import { DuplicateTaxIdError, useSaveTaxId, useTaxId, type TaxIdState, type TaxIdType } from '@/hooks/useTaxId';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Chamado depois de gravar os dados, com o que ficou salvo. */
  onConfirmed: (saved: TaxIdState) => void;
  copy: { title: string; description: string; confirm: string; dismiss?: string };
}

const TAX_ID_TYPES: TaxIdType[] = ['cpf', 'cnpj'];

/** Dados para a nota fiscal da assinatura: CPF/CNPJ, telefone e e-mail de contato. */
export function BillingDataDialog({ open, onOpenChange, onConfirmed, copy }: Props) {
  const { t } = useTranslation(['pricing', 'proposals', 'common']);
  const { user } = useAuth();
  const { data: current } = useTaxId();
  const save = useSaveTaxId();
  const [type, setType] = useState<TaxIdType>('cpf');
  const [taxId, setTaxId] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  // Ao abrir, parte do que a pessoa já tem no cadastro.
  useEffect(() => {
    if (!open) return;
    setType(current?.taxIdType ?? 'cpf');
    setTaxId(formatTaxId(current?.taxId));
    setPhone(formatPhone(current?.phone));
    setEmail(current?.billingEmail || user?.email || '');
  }, [open, current?.taxId, current?.taxIdType, current?.phone, current?.billingEmail, user?.email]);

  const handleConfirm = async () => {
    if (!isValidPixKey(taxId.trim(), type)) {
      toast({ title: t('proposals:form.taxId.invalid'), variant: 'destructive' });
      return;
    }
    if (!isValidPhone(phone)) {
      toast({ title: t('billingData.invalidPhone'), variant: 'destructive' });
      return;
    }
    if (!isValidContactEmail(email)) {
      toast({ title: t('billingData.invalidEmail'), variant: 'destructive' });
      return;
    }
    try {
      const saved = await save.mutateAsync({ taxId: taxId.trim(), taxIdType: type, phone, billingEmail: email });
      onOpenChange(false);
      onConfirmed(saved);
    } catch (e: any) {
      toast({
        title: e instanceof DuplicateTaxIdError ? t('proposals:form.taxId.duplicate') : t('proposals:form.taxId.saveError'),
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!save.isPending) onOpenChange(o); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ReceiptText className="h-5 w-5 text-primary" />
            {copy.title}
          </DialogTitle>
          <DialogDescription>{copy.description}</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <Label>{t('proposals:form.taxId.type')}</Label>
            <Select value={type} onValueChange={(v) => setType(v as TaxIdType)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {TAX_ID_TYPES.map((tp) => (
                  <SelectItem key={tp} value={tp}>{t(`proposals:form.taxId.types.${tp}`)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="billing_tax_id">{t('proposals:form.taxId.field')}</Label>
            <Input
              id="billing_tax_id"
              value={taxId}
              onChange={(e) => setTaxId(e.target.value)}
              placeholder={t(`proposals:form.taxId.placeholder.${type}`)}
              inputMode="numeric"
            />
          </div>
          <div className="sm:col-span-3">
            <Label htmlFor="billing_phone">{t('billingData.phone')}</Label>
            <Input
              id="billing_phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t('billingData.phonePlaceholder')}
              autoComplete="tel"
            />
          </div>
          <div className="sm:col-span-3">
            <Label htmlFor="billing_email">{t('billingData.email')}</Label>
            <Input
              id="billing_email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
        </div>

        <p className="text-xs text-muted-foreground">{t('billingData.hint')}</p>

        <DialogFooter className="gap-2">
          {copy.dismiss && (
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={save.isPending}>
              {copy.dismiss}
            </Button>
          )}
          <Button onClick={handleConfirm} disabled={save.isPending}>
            {save.isPending ? t('common:actions.save') : copy.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
