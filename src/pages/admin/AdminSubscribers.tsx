import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Copy } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/format';
import { formatPhone, formatTaxId } from '@/lib/billingProfile';
import { requiresBillingAddress } from '@/lib/stripeCheckout';

interface Subscriber {
  user_id: string;
  full_name: string | null;
  company_name: string | null;
  email: string | null;
  account_email: string | null;
  phone: string | null;
  tax_id: string | null;
  tax_id_type: string | null;
  address: {
    line1: string | null; line2: string | null; city: string | null;
    state: string | null; postal_code: string | null; country: string | null;
  } | null;
  plan_name: string | null;
  plan_price: number | null;
  plan_currency: string | null;
  plan_interval: string | null;
  status: string;
  starts_at: string | null;
  expires_at: string | null;
}

const addressText = (a: Subscriber['address']) =>
  a ? [a.line1, a.line2, [a.city, a.state].filter(Boolean).join(' - '), a.postal_code].filter(Boolean).join(', ') : '';

const statusVariant: Record<string, 'default' | 'secondary' | 'outline' | 'destructive'> = {
  active: 'default',
  past_due: 'destructive',
  cancelled: 'outline',
};

export default function AdminSubscribers() {
  const { t } = useTranslation('admin');

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin_subscribers'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('admin-subscribers');
      if (error) throw error;
      return (data?.subscribers ?? []) as Subscriber[];
    },
  });

  const Pending = () => <Badge variant="outline" className="text-muted-foreground">{t('subscribers.pending')}</Badge>;

  const copyRow = async (s: Subscriber) => {
    const pending = t('subscribers.pending');
    const address = addressText(s.address) || (requiresBillingAddress(s.tax_id_type, s.tax_id) ? pending : t('subscribers.notRequired'));
    const price = s.plan_price != null ? formatCurrency(Number(s.plan_price), s.plan_currency || undefined) : '';
    const lines = [
      `${t('subscribers.name')}: ${[s.company_name, s.full_name].filter(Boolean).join(' — ') || pending}`,
      `${t('subscribers.document')}: ${s.tax_id ? `${formatTaxId(s.tax_id)}${s.tax_id_type ? ` (${s.tax_id_type.toUpperCase()})` : ''}` : pending}`,
      `${t('subscribers.email')}: ${s.email || pending}`,
      `${t('subscribers.phone')}: ${s.phone ? formatPhone(s.phone) : pending}`,
      `${t('subscribers.address')}: ${address}`,
      `${t('subscribers.plan')}: ${[s.plan_name, price].filter(Boolean).join(' — ')}`,
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    toast.success(t('subscribers.copied'));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('subscribers.title')}</CardTitle>
        <CardDescription>{t('subscribers.subtitle')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading ? (
          <p className="text-sm text-muted-foreground">…</p>
        ) : isError ? (
          <p className="text-sm text-destructive">{t('subscribers.loadError')}</p>
        ) : !data?.length ? (
          <p className="text-sm text-muted-foreground">{t('subscribers.empty')}</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('subscribers.name')}</TableHead>
                  <TableHead>{t('subscribers.document')}</TableHead>
                  <TableHead>{t('subscribers.email')}</TableHead>
                  <TableHead>{t('subscribers.phone')}</TableHead>
                  <TableHead>{t('subscribers.address')}</TableHead>
                  <TableHead>{t('subscribers.plan')}</TableHead>
                  <TableHead>{t('subscribers.status')}</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((s) => (
                  <TableRow key={`${s.user_id}-${s.starts_at}`}>
                    <TableCell className="min-w-[160px]">
                      <div className="font-medium">{s.company_name || s.full_name || '—'}</div>
                      {s.company_name && s.full_name && (
                        <div className="text-xs text-muted-foreground">{s.full_name}</div>
                      )}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {s.tax_id ? (
                        <>
                          {formatTaxId(s.tax_id)}
                          {s.tax_id_type && <span className="ml-1 text-xs uppercase text-muted-foreground">{s.tax_id_type}</span>}
                        </>
                      ) : <Pending />}
                    </TableCell>
                    <TableCell>{s.email || <Pending />}</TableCell>
                    <TableCell className="whitespace-nowrap">{s.phone ? formatPhone(s.phone) : <Pending />}</TableCell>
                    <TableCell className="min-w-[180px] text-sm">
                      {addressText(s.address) || (
                        requiresBillingAddress(s.tax_id_type, s.tax_id)
                          ? <Pending />
                          : <span className="text-xs text-muted-foreground">{t('subscribers.notRequired')}</span>
                      )}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <div>{s.plan_name}</div>
                      <div className="text-xs text-muted-foreground">
                        {s.plan_price != null && formatCurrency(Number(s.plan_price), s.plan_currency || undefined)}
                        {s.starts_at && ` · ${t('subscribers.since')} ${new Date(s.starts_at).toLocaleDateString('pt-BR')}`}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant[s.status] ?? 'secondary'}>
                        {t(`subscribers.statuses.${s.status}`, { defaultValue: s.status })}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" onClick={() => copyRow(s)}>
                        <Copy className="mr-1 h-4 w-4" />
                        {t('subscribers.copy')}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
        <p className="text-xs text-muted-foreground">{t('subscribers.addressNote')}</p>
      </CardContent>
    </Card>
  );
}
