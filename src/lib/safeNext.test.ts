import { describe, expect, it } from 'vitest';
import { safeNext } from './safeNext';

const ORIGIN = 'https://orca-mento.app';

describe('post-login destination', () => {
  it('keeps a path inside the app', () => {
    expect(safeNext('/proposals/123?tab=items#top', ORIGIN)).toBe('/proposals/123?tab=items#top');
    expect(safeNext('/oauth/consent?client_id=abc', ORIGIN)).toBe('/oauth/consent?client_id=abc');
  });

  it('refuses destinations that leave the app', () => {
    expect(safeNext('https://evil.example/login', ORIGIN)).toBeNull();
    expect(safeNext('//evil.example', ORIGIN)).toBeNull();
    expect(safeNext('/\\evil.example', ORIGIN)).toBeNull();
    expect(safeNext('/\\\\evil.example', ORIGIN)).toBeNull();
    expect(safeNext('/\t/evil.example', ORIGIN)).toBeNull();
    expect(safeNext('/\n/evil.example', ORIGIN)).toBeNull();
    expect(safeNext('javascript:alert(1)', ORIGIN)).toBeNull();
  });

  it('has no destination when none was given', () => {
    expect(safeNext(null, ORIGIN)).toBeNull();
    expect(safeNext('', ORIGIN)).toBeNull();
  });
});
