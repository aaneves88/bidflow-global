// Conta que recebe o plano pago: só o identificador que o próprio app gravou
// no checkout. O e-mail do pagamento nunca decide a conta — cadastrar um
// endereço não prova que a pessoa é dona dele.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function checkoutAccountId(session: {
  metadata?: Record<string, unknown> | null
  client_reference_id?: unknown
} | null | undefined): string | null {
  for (const candidate of [session?.metadata?.user_id, session?.client_reference_id]) {
    if (typeof candidate === 'string' && UUID.test(candidate)) return candidate.toLowerCase()
  }
  return null
}
