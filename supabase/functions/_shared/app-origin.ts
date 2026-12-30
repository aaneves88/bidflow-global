// Endereços da própria Orca. Links que o sistema monta (e-mails, volta do
// pagamento, confirmação de cadastro) só podem apontar para um deles.
export const APP_URL = 'https://orca-mento.app'

const APP_HOSTS = new Set(['orca-mento.app', 'www.orca-mento.app', 'bidflow-global.lovable.app'])
const PREVIEW_HOST = /^(id-preview--)?4f1c7d3a-9fb6-4d83-b13d-ec53ce26f9fa\.(lovable\.app|lovableproject\.com)$/

/** Origem (https://host) quando o endereço é da Orca; senão null. */
export function allowedAppOrigin(value: unknown): string | null {
  if (typeof value !== 'string' || !value || value.length > 2000) return null
  let url: URL
  try { url = new URL(value) } catch { return null }
  if (url.username || url.password) return null
  const host = url.hostname.toLowerCase()
  if (url.protocol === 'https:' && !url.port && (APP_HOSTS.has(host) || PREVIEW_HOST.test(host))) return url.origin
  if (url.protocol === 'http:' && (host === 'localhost' || host === '127.0.0.1')) return url.origin
  return null
}

/** Origem da Orca informada pelo chamador, ou o endereço oficial. */
export function appOriginOrDefault(value: unknown): string {
  return allowedAppOrigin(value) ?? APP_URL
}

/** Endereço completo dentro da Orca; qualquer outro vira `fallbackPath` no endereço oficial. */
export function safeAppRedirect(value: unknown, fallbackPath = '/dashboard'): string {
  const origin = allowedAppOrigin(value)
  if (!origin) return `${APP_URL}${fallbackPath}`
  const url = new URL(value as string)
  return `${origin}${url.pathname}${url.search}${url.hash}`
}
