import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { checkoutRoute, getStripePaymentLink } from '@/lib/stripeCheckout';
import { useTaxId } from '@/hooks/useTaxId';
import { trackProductEvent } from '@/lib/productEvents';
import { trackMeta } from '@/lib/analytics';

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  /** Onde o paywall foi exibido (ex.: 'proposals_limit', 'proposal_form'). */
  context?: string;
}

export function UpgradeModal({ open, onOpenChange, title, description, context }: UpgradeModalProps) {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: fiscal } = useTaxId();

  // Só quando o modal é efetivamente exibido ao usuário.
  useEffect(() => {
    if (!open || !user?.id) return;
    void trackProductEvent('paywall_viewed', user.id, { context: context ?? 'upgrade_modal' });
  }, [open, user?.id, context]);

  const handleUpgrade = () => {
    // Sem documento, sem telefone ou com CNPJ: vai para a página de planos, que pede o CPF/CNPJ e usa o checkout com endereço.
    const link = getStripePaymentLink(user);
    const route = checkoutRoute({ taxId: fiscal?.taxId, taxIdType: fiscal?.taxIdType, phone: fiscal?.phone, isAnnual: false, hasPaymentLink: !!link });
    const paymentLink = route === 'payment_link' ? link : null;
    if (user?.id) void trackProductEvent('checkout_started', user.id, { context: context ?? 'upgrade_modal' });
    trackMeta('InitiateCheckout');
    onOpenChange(false);
    if (paymentLink) {
      window.open(paymentLink, '_blank', 'noopener,noreferrer');
    } else {
      navigate('/app/planos');
    }
  };


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <DialogTitle className="text-center text-xl">
            {title ?? t('upgradeModal.title')}
          </DialogTitle>
          <DialogDescription className="text-center">
            {description ?? t('upgradeModal.description')}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-center">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('upgradeModal.viewPlans')}
          </Button>
          <Button onClick={handleUpgrade}>
            {t('upgradeModal.upgrade')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
