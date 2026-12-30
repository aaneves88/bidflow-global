// Stripe Checkout session creator (BYOK Stripe via STRIPE_SECRET_KEY)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.95.0";
import Stripe from "https://esm.sh/stripe@14.21.0?target=deno";
import { billingAddressCollection } from "./billing.ts";
import { appOriginOrDefault } from "../_shared/app-origin.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: claims, error: authErr } = await supabase.auth.getClaims(token);
    if (authErr || !claims?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = claims.claims.sub as string;
    const userEmail = claims.claims.email as string | undefined;

    const body = await req.json().catch(() => ({}));
    const planId = body?.plan_id;
    if (!planId || typeof planId !== "string") {
      return new Response(JSON.stringify({ error: "plan_id required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Load integration settings (service role to bypass RLS read filters)
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data: settings, error: sErr } = await admin
      .from("app_settings")
      .select("key, value")
      .in("category", ["integrations", "stripe"]);
    if (sErr) throw sErr;

    const map = Object.fromEntries((settings ?? []).map((s: any) => [s.key, s.value]));
    if (map.stripe_enabled !== true) {
      return new Response(JSON.stringify({ error: "Stripe is not enabled" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const productMapping = (map.stripe_product_mapping ?? {}) as Record<string, string>;
    let priceId: string | null = productMapping[planId] ?? null;

    const secretKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!secretKey) {
      return new Response(JSON.stringify({ error: "STRIPE_SECRET_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const stripe = new Stripe(secretKey, { apiVersion: "2024-06-20" });

    // Plano sem preço mapeado (o mensal é vendido por link fixo): usa o preço do
    // mesmo produto no Stripe com o mesmo intervalo e valor do plano.
    if (!priceId) {
      const { data: plan } = await admin
        .from("plans")
        .select("price, interval")
        .eq("id", planId)
        .eq("is_active", true)
        .maybeSingle();
      const amount = Math.round(Number(plan?.price) * 100);
      if (plan && amount > 0) {
        for (const mapped of Object.values(productMapping)) {
          const known = await stripe.prices.retrieve(mapped);
          const productId = typeof known.product === "string" ? known.product : known.product.id;
          const siblings = await stripe.prices.list({ product: productId, active: true, type: "recurring", limit: 100 });
          const match = siblings.data.find(
            (p) => p.recurring?.interval === plan.interval && p.unit_amount === amount,
          );
          if (match) {
            priceId = match.id;
            break;
          }
        }
      }
    }
    if (!priceId) {
      return new Response(JSON.stringify({ error: "No Stripe price mapped for this plan" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Nota fiscal: assinante com CNPJ informa o endereço de faturamento no checkout.
    const { data: fiscal, error: fiscalErr } = await admin
      .from("profiles")
      .select("tax_id, tax_id_type")
      .eq("id", userId)
      .maybeSingle();
    if (fiscalErr) throw fiscalErr;

    // A volta do pagamento só pode ser para a própria Orca.
    const returnOrigin = appOriginOrDefault(req.headers.get("origin"));

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      billing_address_collection: billingAddressCollection(fiscal?.tax_id_type, fiscal?.tax_id),
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      allow_promotion_codes: true,
      success_url: map.stripe_success_url || `${returnOrigin}/dashboard?checkout=success`,
      cancel_url: map.stripe_cancel_url || `${returnOrigin}/pricing?checkout=cancel`,
      customer_email: userEmail,
      client_reference_id: userId,
      metadata: { user_id: userId, plan_id: planId },
      subscription_data: { metadata: { user_id: userId, plan_id: planId } },
    });

    return new Response(JSON.stringify({ url: session.url }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("stripe-create-checkout error", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
