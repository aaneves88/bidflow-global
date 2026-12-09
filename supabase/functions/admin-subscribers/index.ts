// Painel "Assinantes" do admin: lista quem paga a assinatura com os dados para
// emitir a nota fiscal. Documento, telefone e e-mail vêm do cadastro na Orca;
// o endereço vem do cliente no Stripe (só é pedido de quem assina com CNPJ).
// Somente administradores; não recebe parâmetros.

import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import Stripe from 'https://esm.sh/stripe@14.21.0?target=deno'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const admin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )
    const caller = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: req.headers.get('Authorization') || '' } } },
    )
    const { data: userData } = await caller.auth.getUser()
    if (!userData.user) return json({ error: 'unauthorized' }, 401)
    const { data: isAdmin } = await admin.rpc('has_role', { _user_id: userData.user.id, _role: 'admin' })
    if (!isAdmin) return json({ error: 'forbidden' }, 403)

    // Pagante = assinatura criada pelo Stripe (cortesias não têm assinatura).
    const { data: plans, error: plansErr } = await admin
      .from('user_plans')
      .select('user_id, status, starts_at, expires_at, stripe_customer_id, stripe_subscription_id, stripe_email, plans!inner(name, price, currency, interval)')
      .not('stripe_subscription_id', 'is', null)
      .order('starts_at', { ascending: false })
    if (plansErr) throw plansErr

    const userIds = [...new Set((plans ?? []).map((p) => p.user_id))]
    const { data: profiles, error: profilesErr } = await admin
      .from('profiles')
      .select('id, full_name, company_name, email, billing_email, phone, tax_id, tax_id_type')
      .in('id', userIds.length ? userIds : ['00000000-0000-0000-0000-000000000000'])
    if (profilesErr) throw profilesErr
    const byId = new Map((profiles ?? []).map((p) => [p.id, p]))

    const secretKey = Deno.env.get('STRIPE_SECRET_KEY')
    const stripe = secretKey ? new Stripe(secretKey, { apiVersion: '2024-06-20' }) : null

    const subscribers = await Promise.all(
      (plans ?? []).map(async (row: any) => {
        const profile: any = byId.get(row.user_id) ?? {}
        let address: Record<string, string | null> | null = null
        let stripeName: string | null = null
        let stripePhone: string | null = null
        if (stripe && row.stripe_customer_id) {
          try {
            const customer = await stripe.customers.retrieve(row.stripe_customer_id)
            if (!('deleted' in customer && customer.deleted)) {
              const c = customer as Stripe.Customer
              stripeName = c.name ?? null
              stripePhone = c.phone ?? null
              if (c.address?.line1) {
                address = {
                  line1: c.address.line1,
                  line2: c.address.line2 ?? null,
                  city: c.address.city ?? null,
                  state: c.address.state ?? null,
                  postal_code: c.address.postal_code ?? null,
                  country: c.address.country ?? null,
                }
              }
            }
          } catch (e) {
            console.error('admin-subscribers: stripe customer lookup failed', row.stripe_customer_id, (e as Error).message)
          }
        }
        return {
          user_id: row.user_id,
          full_name: profile.full_name ?? stripeName,
          company_name: profile.company_name ?? null,
          email: profile.billing_email || profile.email || row.stripe_email || null,
          account_email: profile.email ?? null,
          phone: profile.phone || stripePhone,
          tax_id: profile.tax_id ?? null,
          tax_id_type: profile.tax_id_type ?? null,
          address,
          plan_name: row.plans?.name ?? null,
          plan_price: row.plans?.price ?? null,
          plan_currency: row.plans?.currency ?? 'BRL',
          plan_interval: row.plans?.interval ?? null,
          status: row.status,
          starts_at: row.starts_at,
          expires_at: row.expires_at,
        }
      }),
    )

    return json({ subscribers })
  } catch (e) {
    console.error('admin-subscribers error', e)
    return json({ error: (e as Error).message }, 500)
  }
})
