import { describe, expect, it } from 'vitest';
import { readableOnLight, safeHexColor, safeImageSrc } from './brandSafety';

describe('branding values used in the proposal PDF', () => {
  it('keeps real hex colors and expands the short form', () => {
    expect(safeHexColor('#06B6D4', '#000000')).toBe('#06B6D4');
    expect(safeHexColor(' #abc ', '#000000')).toBe('#aabbcc');
  });

  it('replaces anything that is not a hex color with the fallback', () => {
    const fallback = '#3B82F6';
    expect(safeHexColor('red;"><img src=x onerror=alert(1)>', fallback)).toBe(fallback);
    expect(safeHexColor('#fff" onmouseover="x', fallback)).toBe(fallback);
    expect(safeHexColor('url(javascript:alert(1))', fallback)).toBe(fallback);
    expect(safeHexColor('', fallback)).toBe(fallback);
    expect(safeHexColor(null, fallback)).toBe(fallback);
  });

  it('keeps uploaded logos, https addresses and app assets', () => {
    expect(safeImageSrc('data:image/png;base64,iVBORw0KGgo=')).toBe('data:image/png;base64,iVBORw0KGgo=');
    expect(safeImageSrc('https://example.com/logo.png')).toBe('https://example.com/logo.png');
    expect(safeImageSrc('/assets/orca-mark-mono.png')).toBe('/assets/orca-mark-mono.png');
  });

  it('drops logo values that could carry markup or scripts', () => {
    expect(safeImageSrc('x" onerror="alert(1)')).toBe('');
    expect(safeImageSrc('https://example.com/a.png" onerror="alert(1)')).toBe('');
    expect(safeImageSrc('javascript:alert(1)')).toBe('');
    expect(safeImageSrc('data:text/html;base64,PHNjcmlwdD4=')).toBe('');
    expect(safeImageSrc('//evil.example/logo.png')).toBe('');
    expect(safeImageSrc('')).toBe('');
  });

  it('replaces very light accent colors on white while keeping readable ones', () => {
    expect(readableOnLight('#F0FDFA', '#0F172A')).toBe('#0F172A');
    expect(readableOnLight('#FFFFFF', '#0F172A')).toBe('#0F172A');
    expect(readableOnLight('#22C55E', '#0F172A')).toBe('#22C55E');
    expect(readableOnLight('#06B6D4', '#0F172A')).toBe('#06B6D4');
  });
});
