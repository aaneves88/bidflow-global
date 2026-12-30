/**
 * Destino pós-login vindo de ?next=. Só aceita caminho interno da própria Orca:
 * nada de outro site, barra invertida, caracteres de controle ou "//".
 */
export function safeNext(value: string | null | undefined, origin: string = window.location.origin): string | null {
  if (!value) return null;
  if (!value.startsWith('/') || value.startsWith('//')) return null;
  // eslint-disable-next-line no-control-regex
  if (/[\\\u0000-\u001f\u007f]/.test(value)) return null;
  try {
    const url = new URL(value, origin);
    if (url.origin !== origin) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}
