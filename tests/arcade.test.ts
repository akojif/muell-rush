import { describe, expect, it } from 'vitest';
import { cityStats } from '../src/ui/screens/landing/arcadeData';
import { CITIES } from '../src/data/cities';
import { ITEMS } from '../src/data/items';

describe('city select data', () => {
  it('derives city stats from the real verdicts', () => {
    const bio = (id: 'wien' | 'graz' | 'linz') => cityStats(id).find((s) => s.kind === 'bio')!;
    const actual = (id: 'wien' | 'graz' | 'linz') => ITEMS.filter((i) => CITIES[id].verdicts[i.id].bin === 'bio').length;
    expect(bio('wien').count).toBe(actual('wien'));
    // Linz takes the most in its organic bin (meat, bones, cooked food), so it maxes the bar.
    expect(bio('linz').level).toBe(1);
    expect(bio('wien').level).toBeLessThan(bio('graz').level);
  });
});
