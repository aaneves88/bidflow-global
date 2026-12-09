import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { annualSavingsPercent } from '@/lib/annualSavings';
import { useTranslation } from 'react-i18next';
import { usePlans } from '@/hooks/usePlans';
import { useSubscription } from '@/hooks/useSubscription';
import { useAppSettings } from '@/hooks/useAppSettings';
import { useAuth } from '@/contexts/AuthContext';
import { checkoutRoute, getStripePaymentLink } from '@/lib/stripeCheckout';
import { useTaxId, type TaxIdState } from '@/hooks/useTaxId';
import { BillingDataDialog } from '@/components/BillingDataDialog';
import { useStripePortal } from '@/hooks/useStripePortal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, ArrowLeft } from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import { isUnlimited } from '@/lib/planLimits';
import { toast } from '@/hooks/use-toast';
import { Seo } from '@/components/Seo';
import { trackProductEvent } from '@/lib/productEvents';
import { trackMeta } from '@/lib/analytics';

export default function Pricing({ embedded = false }: { embedded?: boolean } = {}) {
  const { t } = useTranslation(['pricing', 'common']);
  const { user } = useAuth();
  const { plans, isLoading } = usePlans();
  const subscription = useSubscription();
  const { getSetting } = useAppSettings('integrations');
  const navigate = useNavigate();
  const { openPortal, loading: portalLoading } = useStripePortal();
  const { data: fiscal, refetch: refetchFiscal } = useTaxId();
  // Plano escolhido enquanto a pessoa informa os dados da nota fiscal pedidos antes do pagamento.
  const [taxIdPlan, setTaxIdPlan] = useState<string | null>(null);

  const [billing, setBilling] = useState<'month' | 'year'>('month');
  const monthlyPaid = plans.find((p: any) => !p.is_starter && p.interval !== 'year');
  const annualPaid = plans.find((p: any) => !p.is_starter && p.interval === 'year');
  const hasAnnual = Boolean(annualPaid);
  const savings = annualSavingsPercent(Number(monthlyPaid?.price), Number(annualPaid?.price));
  const visiblePlans = [...plans].sort((a: any, b: any) => Number(b.is_starter) - Number(a.is_starter)).filter(
    (p: any) => p.is_starter || !hasAnnual || (billing === 'year' ? p.interval === 'year' : p.interval !== 'year'),
  );

  const stripeEnabled = getSetting('stripe_enabled') === true;
  const hasPaymentLink = Boolean(import.meta.env.VITE_STRIPE_PAYMENT_LINK);
  const canSubscribe = stripeEnabled || hasPaymentLink;

  const intervalSuffix = (interval: string) => {
    const map: Record<string, string> = { month: t('interval.month'), year: t('interval.year'), week: t('interval.week'), day: t('interval.day') };
    return map[interval] || `/${interval}`;
  };

  const handleSubscribe = async (planId: string, savedFiscal?: TaxIdState) => {
    if (!user) {
      navigate('/register');
      return;
    }

    // Payment Link (com client_reference_id + prefilled_email) só vale para o plano mensal
    const chosen = plans.find((p: any) => p.id === planId);
    // Nota fiscal: sem documento ou telefone, pede os dados antes; CNPJ vai pelo checkout do servidor, que pede endereço.
    const doc = savedFiscal ?? fiscal ?? (await refetchFiscal()).data;
    const route = checkoutRoute({
      taxId: doc?.taxId,
      taxIdType: doc?.taxIdType,
      phone: doc?.phone,
      isAnnual: chosen?.interval === 'year',
      hasPaymentLink,
    });
    if (route === 'ask_tax_id') {
      setTaxIdPlan(planId);
      return;
    }
    const paymentLink = route === 'payment_link' ? getStripePaymentLink(user) : null;
    if (paymentLink) {
      void trackProductEvent('checkout_started', user.id, { context: 'pricing', plan_id: planId });
      trackMeta('InitiateCheckout');
      window.open(paymentLink, '_blank', 'noopener,noreferrer');
      return;
    }

    // Com link fixo configurado ou plano anual, o checkout do servidor confere o Stripe por conta própria
    // (assinantes comuns não enxergam a configuração do Stripe daqui).
    if (!stripeEnabled && !hasPaymentLink && chosen?.interval !== 'year') {
      toast({ title: t('comingSoon'), description: t('comingSoonDescription') });
      return;
    }
    try {
      const { supabase } = await import('@/integrations/supabase/client');
      const { data, error } = await supabase.functions.invoke('stripe-create-checkout', {
        body: { plan_id: planId },
      });
      if (error) throw error;
      if (data?.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (e: any) {
      toast({ title: 'Erro', description: e.message, variant: 'destructive' });
    }
  };


  // Descrição da busca puxa os valores reais do banco para nunca divergir da tela.
  const freePlan = plans.find((p) => p.is_starter);
  const paidPlan = plans.find((p) => !p.is_starter);
  const freeLimit = freePlan
    ? isUnlimited(freePlan.max_proposals)
      ? 'propostas ilimitadas'
      : `${freePlan.max_proposals} proposta${Number(freePlan.max_proposals) === 1 ? '' : 's'}`
    : 'propostas grátis';
  const paidPrice =
    paidPlan && typeof paidPlan.price === 'number'
      ? `${formatCurrency(paidPlan.price, paidPlan.currency || undefined)}${intervalSuffix(paidPlan.interval || 'month')}`
      : null;
  const seoDescription = paidPrice
    ? `Comece grátis com ${freeLimit} e assine o ${paidPlan?.name || 'Premium'} por ${paidPrice} para propostas e clientes ilimitados, PDF, modelos e marca própria. Sem fidelidade.`
    : `Comece grátis com ${freeLimit} e evolua para o plano pago com propostas e clientes ilimitados, PDF e marca própria. Sem fidelidade.`;

  return (
    <div className={embedded ? "" : "min-h-screen bg-background"}>
      <Seo
        title="Planos e preços — Orca | Grátis para começar"
        description={seoDescription}
        path="/pricing"
      />
      {!embedded && <nav className="border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold tracking-tight">Orca</Link>
          <div className="flex items-center gap-3">
            {user ? (
              <Button variant="ghost" asChild>
                <Link to="/dashboard"><ArrowLeft className="mr-2 h-4 w-4" />{t('common:nav.dashboard')}</Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" asChild><Link to="/login">{t('common:nav.signIn')}</Link></Button>
                <Button asChild><Link to="/register">{t('common:nav.getStarted')}</Link></Button>
              </>
            )}
          </div>
        </div>
      </nav>}

      <section className={embedded ? "py-4" : "py-16 sm:py-24"}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">{t('title')}</h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">{t('subtitle')}</p>
            {!user && (
              <p className="mt-3 text-sm font-medium text-primary max-w-2xl mx-auto">{t('freeFirstNote')}</p>
            )}
          </div>

          {isLoading ? (
            <p className="text-center text-muted-foreground">{t('loading')}</p>
          ) : plans.length === 0 ? (
            <p className="text-center text-muted-foreground">{t('noPlans')}</p>
          ) : (
            <>
            {hasAnnual && (
              <div className="flex justify-center mb-8">
                <div className="inline-flex rounded-full border bg-muted p-1" role="group">
                  {(['month', 'year'] as const).map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBilling(b)}
                      aria-pressed={billing === b}
                      className={`px-4 py-1.5 text-sm font-medium rounded-full transition-colors ${billing === b ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'}`}
                    >
                      {b === 'month' ? t('billing.monthly') : t('billing.annual')}
                      {b === 'year' && savings > 0 && (
                        <span className="ml-2 text-xs text-primary">-{savings}%</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="grid gap-6 md:grid-cols-2 max-w-3xl mx-auto">
              {visiblePlans.map((p: any) => {
                const isCurrent = subscription.plan?.id === p.id;
                // Dedupe defensivo: evita item repetido caso o plano tenha features duplicadas.
                const features: string[] = Array.from(
                  new Set((Array.isArray(p.features) ? p.features : []).map((f: string) => String(f).trim()))
                );
                return (
                  <Card key={p.id} className={p.is_starter ? 'border-primary' : ''}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-2xl">{p.name}</CardTitle>
                        {p.is_starter && <Badge variant="default">{t('starter')}</Badge>}
                      </div>
                      {p.description && <p className="text-sm text-muted-foreground mt-1">{p.description}</p>}
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        {Number(p.price) === 0 ? (
                          <span className="text-3xl font-bold">{t('free')}</span>
                        ) : (
                          <>
                            <span className="text-3xl font-bold">{formatCurrency(Number(p.price), p.currency).replace(/[.,]00$/, '')}</span>
                            <span className="text-muted-foreground">{intervalSuffix(p.interval)}</span>
                          </>
                        )}
                        {p.interval === 'year' && Number(p.price) > 0 && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {t('billing.perMonthEquivalent', { value: formatCurrency(Number(p.price) / 12, p.currency) })}
                            {savings > 0 && <Badge variant="secondary" className="ml-2">{t('billing.save', { pct: savings })}</Badge>}
                          </p>
                        )}
                        {p.trial_days > 0 && (
                          <Badge variant="outline" className="ml-2">{t('trialBadge', { days: p.trial_days })}</Badge>
                        )}
                      </div>

                      <ul className="space-y-2 text-sm">
                        {features.length === 0 && (
                          <>
                            <li className="flex items-start gap-2">
                              <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                              <span>
                                {isUnlimited(p.max_proposals)
                                  ? t('features.unlimitedProposals')
                                  : t('features.proposalsLimit', { count: p.max_proposals })}
                              </span>
                            </li>
                            <li className="flex items-start gap-2">
                              <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                              <span>
                                {isUnlimited(p.max_clients)
                                  ? t('features.unlimitedClients')
                                  : t('features.clientsLimit', { count: p.max_clients })}
                              </span>
                            </li>
                          </>
                        )}
                        {features.map((f: string, i: number) => (
                          <li key={i} className="flex items-start gap-2">
                            <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                            <span>{f}</span>
                          </li>
                        ))}
                        {p.allow_custom_branding && !features.some((f) => /marca|brand/i.test(f)) && (
                          <li className="flex items-start gap-2">
                            <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                            <span>{t('features.customBranding')}</span>
                          </li>
                        )}
                      </ul>

                      {isCurrent && Number(p.price) > 0 ? (
                        <div className="space-y-2">
                          <Button className="w-full" disabled>{t('current')}</Button>
                          <Button
                            className="w-full"
                            variant="outline"
                            onClick={openPortal}
                            disabled={portalLoading}
                          >
                            {t('manageSubscription')}
                          </Button>
                        </div>
                      ) : isCurrent ? (
                        <Button className="w-full" disabled>{t('current')}</Button>
                      ) : !user ? (
                        <Button className="w-full" asChild>
                          <Link to="/register">{t('createFreeAccount')}</Link>
                        </Button>
                      ) : Number(p.price) === 0 ? (
                        <Button className="w-full" variant="outline" asChild>
                          <Link to="/dashboard">{t('common:nav.dashboard')}</Link>
                        </Button>
                      ) : canSubscribe || p.interval === 'year' ? (
                        <Button className="w-full" onClick={() => handleSubscribe(p.id)}>{t('subscribe')}</Button>
                      ) : (
                        <Button className="w-full" variant="outline" disabled title={t('comingSoonDescription')}>
                          {t('comingSoon')}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
            </>
          )}
        </div>
      </section>
      <BillingDataDialog
        open={taxIdPlan !== null}
        onOpenChange={(o) => { if (!o) setTaxIdPlan(null); }}
        onConfirmed={(saved) => {
          const planId = taxIdPlan;
          setTaxIdPlan(null);
          if (planId) void handleSubscribe(planId, saved);
        }}
        copy={{
          title: t('taxId.title'),
          description: t('taxId.description'),
          confirm: t('taxId.confirm'),
        }}
      />
    </div>
  );
}
