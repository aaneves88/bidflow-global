import { afterEach, describe, expect, it, vi } from 'vitest';

// Load the Deno helper at runtime without adding it to the browser typecheck.
const helperPath = '../../supabase/functions/_shared/cron-auth.ts';
const { authenticateCronRequest } = await import(helperPath);

afterEach(() => vi.unstubAllGlobals());

function configureSecrets(current: string, previous?: string) {
  vi.stubGlobal('Deno', {
    env: { get: (name: string) => ({
      LOVABLE_CRON_SECRET: current,
      LOVABLE_CRON_SECRET_PREVIOUS: previous,
    })[name] },
  });
}

describe('ebook managed scheduler authentication', () => {
  it('accepts the managed scheduler credential', () => {
    configureSecrets('test-current-token');
    expect(authenticateCronRequest(new Request('https://example.test', {
      headers: { Authorization: 'Bearer test-current-token' },
    }))).toBeNull();
  });

  it('accepts the previous credential during rotation', () => {
    configureSecrets('test-current-token', 'test-previous-token');
    expect(authenticateCronRequest(new Request('https://example.test', {
      headers: { Authorization: 'Bearer test-previous-token' },
    }))).toBeNull();
  });

  it('rejects an unrelated credential', () => {
    configureSecrets('test-current-token');
    expect(authenticateCronRequest(new Request('https://example.test', {
      headers: { Authorization: 'Bearer unrelated-token' },
    }))?.status).toBe(401);
  });

  it('rejects an unauthenticated caller', () => {
    configureSecrets('test-current-token');
    expect(authenticateCronRequest(new Request('https://example.test'))?.status).toBe(401);
  });
});