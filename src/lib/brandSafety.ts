/**
 * Guards for owner-supplied branding (colors, logo) before it is written into
 * the HTML used to render the proposal PDF. Anything that is not a plain hex
 * color or a recognisable image address is replaced, never passed through.
 */

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const IMAGE_DATA_URL = /^data:image\/(?:png|jpe?g|webp|gif|svg\+xml);base64,[a-z0-9+/=]+$/i;
const UNSAFE_URL_CHARS = /["'<>`\s\\]/;

/** Returns `value` as a 6-digit hex color, or `fallback` when it is anything else. */
export function safeHexColor(value: string | null | undefined, fallback: string): string {
  const v = (value ?? '').trim();
  if (!HEX_COLOR.test(v)) return fallback;
  if (v.length === 4) return `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}`;
  return v;
}

/** Returns `value` when it is an inline image, an https address or an app-relative path; '' otherwise. */
export function safeImageSrc(value: string | null | undefined): string {
  const v = (value ?? '').trim();
  if (!v) return '';
  if (IMAGE_DATA_URL.test(v)) return v;
  if (UNSAFE_URL_CHARS.test(v)) return '';
  if (v.startsWith('/') && !v.startsWith('//')) return v;
  try {
    return new URL(v).protocol === 'https:' ? v : '';
  } catch {
    return '';
  }
}

/** Returns `hex` when it is dark enough to stay legible on white, or `fallback` otherwise. */
export function readableOnLight(hex: string, fallback: string): string {
  const clean = safeHexColor(hex, '');
  if (!clean) return fallback;
  const n = parseInt(clean.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.7 ? clean : fallback;
}
