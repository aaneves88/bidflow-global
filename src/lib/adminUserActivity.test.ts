import { describe, expect, it } from 'vitest';
import { getAdminUserActivityStatus } from './adminUserActivity';

const now = Date.parse('2026-12-07T02:26:46Z');

describe('admin user product activity', () => {
  it('classifies RB Floripa with 17 proposals and a proposal three days ago as active', () => {
    expect(getAdminUserActivityStatus(17, '2026-12-04T01:31:46.567Z', now)).toBe('active');
  });

  it('classifies zero proposals as no_proposal', () => {
    expect(getAdminUserActivityStatus(0, null, now)).toBe('no_proposal');
  });

  it('keeps a proposal exactly 30 days old active', () => {
    expect(getAdminUserActivityStatus(1, '2026-11-07T02:26:46Z', now)).toBe('active');
  });

  it('classifies more than 30 days without proposals as inactive', () => {
    expect(getAdminUserActivityStatus(17, '2026-11-07T02:26:45Z', now)).toBe('inactive');
  });

  it('does not infer activity from a missing proposal timestamp', () => {
    expect(getAdminUserActivityStatus(1, null, now)).toBe('inactive');
  });
});