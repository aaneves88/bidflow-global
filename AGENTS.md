# Project Rules (Orca)

## Admin user activity
- Classify user activity from the latest proposal creation returned by the admin-checked activity RPC, never from auth login timestamps; persistent sessions make login dates unreliable, and this keeps the existing table and API unchanged.

## Proposal usage
- Store delivery actions in owner-scoped proposal_usage_events; expose only admin-checked aggregate RPCs across accounts to protect customer data.
- Record public PDF downloads through the rate-limited public proposal function; never label copying or WhatsApp launch as confirmed delivery or infer external PDF opens.
- Public view inserts move only draft/sent proposals to viewed via a database trigger; never override final statuses, and poll owner tracking screens for fresh views.

## Customer help
- The authenticated help page filters the shared video catalog to tutorials and education, reuses its translated metadata, and has no plan/admin gate; this keeps customer help available to every plan without duplicating content.

## Homepage styling
- Scope the homepage theme to `.orca-landing` with semantic CSS variables so marketing design changes never retheme the authenticated app.
- Keep the homepage watermark in a page-owned fixed decorative layer so it remains continuous while scrolling and disappears when leaving the homepage.
- The ebook marketing page reuses `.orca-landing` and its fixed decorative watermark; keep its proof example translated and its capture card sticky without changing submission logic.

## Subscription checkout
- The billing-address rule lives in `supabase/functions/stripe-create-checkout/billing.ts` and is mirrored by `requiresBillingAddress` in `src/lib/stripeCheckout.ts`; change both together, since functions cannot import from `src/`.
- Subscribers the rule flags never use the fixed Stripe payment link, only the server checkout; the fixed link cannot collect an address.
- A plan without a mapped Stripe price resolves to the same-product price matching the plan's interval and amount, so the link-sold plan still works through the server checkout.

- The billing portal opens only for the Stripe customer linked to the account in `user_plans` (see `stripe-portal/customer.ts`); never look a customer up by e-mail, since sign-up does not prove ownership of an address.
- The Stripe webhook activates a plan only for the account id the app recorded at checkout (`stripe-webhook/account.ts`) or an already linked subscription/customer; never match by payment e-mail, for the same reason.

## Plan limits
- Proposal and client limits are enforced by the `enforce_plan_limit` insert triggers, whose `plan_limit_for` mirrors the plan resolution in `src/hooks/useSubscription.ts`; change both together, since the browser check alone can be bypassed.

## System-built links
- Links the system builds (post-login `next`, sign-up confirmation, proposal e-mail button, checkout return) go through `src/lib/safeNext.ts` or `supabase/functions/_shared/app-origin.ts`; never pass a caller-supplied address through, so they cannot lead off Orca.

## Proposal PDF branding
- Owner-supplied colors and logo pass through `src/lib/brandSafety.ts` before entering the HTML rendered for the PDF; never interpolate raw branding values into markup.

## Subscriber invoice data
- The fields a paying subscriber must have are decided by `missingBillingFields` in `src/lib/billingProfile.ts`; `checkoutRoute` and the in-app prompt both use it, so the checkout gate and the prompt never disagree.
- The admin Subscribers tab reads through the admin-checked `admin-subscribers` function, which merges profile data with the Stripe customer address; the address is never stored in the database, so Stripe stays the single source for it.

## Scheduled email jobs (cron → edge functions)
- The daily scheduled email jobs (`send-activation-emails`, `send-coupon-nudge-email`, `send-proposal-followup`, `send-ebook-nurture-emails`) authenticate with the internal token stored in `public.internal_secrets` (key `email_queue_token`; RLS enabled, no public policies, service role/postgres bypass).
- Each function accepts either that token or the service role key. Never point cron jobs at `vault.decrypted_secrets` — the vault was empty, so every daily job silently 401'd and no scheduled email ever went out (found 2026-10-16).
- Preserve existing legacy jobs' internal-token authentication and 60000 ms HTTP timeout when maintaining their callbacks; never recreate the obsolete Vault approach.
- New HTTP schedules use Cloud's managed scheduling tools (HTTP cron SQL migrations are blocked); ebook nurture additionally accepts the generated cron-auth verifier, preserving legacy tokens for existing callers. Keep only one daily ebook callback to avoid duplicate runs.
