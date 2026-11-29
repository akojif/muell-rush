import { describe, expect, it } from 'vitest';
import { arcadeScore, cityStats, rivalryTicker } from '../src/ui/screens/landing/arcadeData';
import { CITIES } from '../src/data/cities';
import { ITEMS } from '../src/data/items';

describe('arcade title screen data', () => {
  it('pads scores like a cabinet', () => {
    expect(arcadeScore(7)).toBe('000007');
    expect(arcadeScore(42, 3)).toBe('042');
    expect(arcadeScore(-3)).toBe('000000');
  });

  it('derives city stats from the real verdicts', () => {
    const bio = (id: 'wien' | 'graz' | 'linz') => cityStats(id).find((s) => s.kind === 'bio')!;
    const actual = (id: 'wien' | 'graz' | 'linz') => ITEMS.filter((i) => CITIES[id].verdicts[i.id].bin === 'bio').length;
    expect(bio('wien').count).toBe(actual('wien'));
    // Linz takes the most in its organic bin (meat, bones, cooked food), so it maxes the bar.
    expect(bio('linz').level).toBe(1);
    expect(bio('wien').level).toBeLessThan(bio('graz').level);
  });

  it('builds a ticker of city differences', () => {
    const lines = rivalryTicker('de');
    expect(lines.length).toBeGreaterThan(6);
    expect(lines.some((l) => l.city.id === 'wien' && l.text.includes('Eierschalen') && l.text.includes('Restmüll'))).toBe(true);
  });
});
