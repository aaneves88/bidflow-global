import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscription } from '@/hooks/useSubscription';
import { useTaxId } from '@/hooks/useTaxId';
import { shouldPromptBillingData } from '@/lib/billingProfile';
import { BillingDataDialog } from '@/components/BillingDataDialog';
import { toast } from '@/hooks/use-toast';

const SNOOZE_DAYS = 3;
const snoozeKey = (userId: string) => `orca_billing_prompt_snooze_${userId}`;

/**
 * Assinante que já paga e está sem documento ou telefone vê este aviso ao entrar,
 * para a Orca conseguir emitir a nota fiscal. Fechar adia o aviso por alguns dias.
 */
export function BillingDataPrompt() {
  const { t } = useTranslation('pricing');
  const { user, isAdmin } = useAuth();
  const subscription = useSubscription();
  const { data: fiscal, isLoading } = useTaxId();
  const [open, setOpen] = useState(false);

  const needed = shouldPromptBillingData({
    isAdmin: !!isAdmin,
    ready: subscription.isReady && !isLoading && !!fiscal,
    isPaid: subscription.isPaid,
    hasStripeSubscription: !!subscription.stripe_subscription_id,
    taxId: fiscal?.taxId,
    phone: fiscal?.phone,
  });

  useEffect(() => {
    if (!needed || !user?.id) return;
    const until = Number(localStorage.getItem(snoozeKey(user.id)) || 0);
    if (Date.now() < until) return;
    setOpen(true);
  }, [needed, user?.id]);

  if (!user) return null;

  return (
    <BillingDataDialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) localStorage.setItem(snoozeKey(user.id), String(Date.now() + SNOOZE_DAYS * 86400000));
      }}
      onConfirmed={() => toast({ title: t('billingPrompt.saved') })}
      copy={{
        title: t('billingPrompt.title'),
        description: t('billingPrompt.description'),
        confirm: t('billingPrompt.confirm'),
        dismiss: t('billingPrompt.later'),
      }}
    />
  );
}
