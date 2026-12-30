import { describe, expect, it } from 'vitest';

// Load the Deno helper at runtime without adding it to the browser typecheck.
const helperPath = '../../supabase/functions/_shared/app-origin.ts';
const { allowedAppOrigin, appOriginOrDefault, safeAppRedirect } = await import(helperPath);

describe('links built by the system stay on Orca', () => {
  it('accepts the official, published and preview addresses', () => {
    expect(allowedAppOrigin('https://orca-mento.app/pricing')).toBe('https://orca-mento.app');
    expect(allowedAppOrigin('https://www.orca-mento.app')).toBe('https://www.orca-mento.app');
    expect(allowedAppOrigin('https://bidflow-global.lovable.app/x')).toBe('https://bidflow-global.lovable.app');
    expect(allowedAppOrigin('https://id-preview--4f1c7d3a-9fb6-4d83-b13d-ec53ce26f9fa.lovable.app')).toBe(
      'https://id-preview--4f1c7d3a-9fb6-4d83-b13d-ec53ce26f9fa.lovable.app',
    );
  });

  it('refuses any other site, including lookalikes', () => {
    for (const bad of [
      'https://evil.example',
      'https://orca-mento.app.evil.example',
      'https://evil.example/orca-mento.app',
      'https://orca-mento.app@evil.example',
      'http://orca-mento.app',
      'https://orca-mento.app:8443',
      'https://other-project.lovable.app',
      'javascript:alert(1)',
      'null',
      '',
      null,
      undefined,
    ]) {
      expect(allowedAppOrigin(bad)).toBeNull();
    }
  });

  it('falls back to the official address', () => {
    expect(appOriginOrDefault('https://evil.example')).toBe('https://orca-mento.app');
    expect(appOriginOrDefault(null)).toBe('https://orca-mento.app');
    expect(safeAppRedirect('https://evil.example/dashboard')).toBe('https://orca-mento.app/dashboard');
    expect(safeAppRedirect(undefined)).toBe('https://orca-mento.app/dashboard');
    expect(safeAppRedirect('https://orca-mento.app/dashboard?x=1')).toBe('https://orca-mento.app/dashboard?x=1');
  });
});
