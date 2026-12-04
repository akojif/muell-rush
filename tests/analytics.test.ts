import { describe, expect, it } from 'vitest';
import { visitBucket } from '../src/analytics';

describe('return-rate buckets', () => {
  it('sorts visits by days since the last one', () => {
    expect(visitBucket(null, '2026-12-04')).toBe('first');
    expect(visitBucket(null, '2026-12-04', true)).toBe('back-unknown');
    expect(visitBucket('2026-12-04', '2026-12-04')).toBe('same-day');
    expect(visitBucket('2026-12-03', '2026-12-04')).toBe('back-1d');
    expect(visitBucket('2026-11-28', '2026-12-04')).toBe('back-2-7d');
    expect(visitBucket('2026-11-01', '2026-12-04')).toBe('back-8d-plus');
  });
});

describe('install prompt timing', () => {
  it('waits for a few games and respects a dismissal for two weeks', async () => {
    const { shouldOfferInstall } = await import('../src/ui/install');
    const now = new Date('2026-12-04T12:00:00Z');
    expect(shouldOfferInstall(1, null, now)).toBe(false);
    expect(shouldOfferInstall(2, null, now)).toBe(true);
    expect(shouldOfferInstall(5, '2026-11-30T12:00:00Z', now)).toBe(false);
    expect(shouldOfferInstall(5, '2026-11-15T12:00:00Z', now)).toBe(true);
  });
});
