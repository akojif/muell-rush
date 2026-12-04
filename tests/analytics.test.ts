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
