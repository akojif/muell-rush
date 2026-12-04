import { describe, expect, it } from 'vitest';
import { CITIES, CITY_IDS, cityTwists, signatureRule, twistItems } from '../src/data/cities';
import { ALL_ITEMS, ITEMS } from '../src/data/items';
import type { CityId, ItemId, StreamKind } from '../src/data/types';

describe('city data integrity', () => {
  it.each(CITY_IDS)('%s has a verdict for every item, pointing at one of its own bins', (id) => {
    const city = CITIES[id];
    const kinds = new Set(city.bins.map((b) => b.kind));
    expect(kinds.size).toBe(city.bins.length);
    for (const item of ALL_ITEMS) {
      const verdict = city.verdicts[item.id];
      expect(verdict, `${id}/${item.id}`).toBeDefined();
      expect(kinds.has(verdict.bin), `${id}/${item.id} → ${verdict.bin}`).toBe(true);
      expect(verdict.tip.de.length).toBeGreaterThan(5);
      expect(verdict.tip.en.length).toBeGreaterThan(5);
      for (const alt of verdict.alsoOk ?? []) expect(kinds.has(alt)).toBe(true);
    }
    expect(Object.keys(city.verdicts).sort()).toEqual(ALL_ITEMS.map((i) => i.id).sort());
  });

  it.each(CITY_IDS)('%s uses every one of its bins at least once', (id) => {
    const city = CITIES[id];
    const used = new Set(Object.values(city.verdicts).map((v) => v.bin));
    for (const bin of city.bins) expect(used.has(bin.kind), `${id} ${bin.kind}`).toBe(true);
  });

  it('item ids are unique', () => {
    expect(new Set(ALL_ITEMS.map((i) => i.id)).size).toBe(ALL_ITEMS.length);
  });
});

/** The researched rules that make each city different (official sources, Nov 2026). */
describe('researched local rules', () => {
  const expectations: [ItemId, Record<CityId, StreamKind>][] = [
    // Vienna's organic bin is "strict vegan"
    ['eggshells', { wien: 'rest', graz: 'bio', linz: 'bio' }],
    ['cooked-pasta', { wien: 'rest', graz: 'bio', linz: 'bio' }],
    // Only Linz takes bones in the organic bin
    ['meat-bones', { wien: 'rest', graz: 'rest', linz: 'bio' }],
    // Flat glass: Mistplatz in Vienna, general waste in Graz and Linz (small mirror)
    ['mirror', { wien: 'dropoff', graz: 'rest', linz: 'rest' }],
    // Household cling film is not packaging in Linz
    ['cling-film', { wien: 'packaging', graz: 'packaging', linz: 'rest' }],
    // Austria-wide: deposit since 2025, metal merged into yellow, drink cartons are not paper
    ['pet-deposit', { wien: 'deposit', graz: 'deposit', linz: 'deposit' }],
    ['can-deposit', { wien: 'deposit', graz: 'deposit', linz: 'deposit' }],
    ['food-tin', { wien: 'packaging', graz: 'packaging', linz: 'packaging' }],
    ['drink-carton', { wien: 'packaging', graz: 'packaging', linz: 'packaging' }],
    ['receipt', { wien: 'rest', graz: 'rest', linz: 'rest' }],
    ['drinking-glass', { wien: 'rest', graz: 'rest', linz: 'rest' }],
    ['battery', { wien: 'dropoff', graz: 'dropoff', linz: 'dropoff' }],
  ];
  it.each(expectations)('%s', (item, bins) => {
    for (const city of CITY_IDS) expect(CITIES[city].verdicts[item].bin, city).toBe(bins[city]);
  });

  it('reports city twists for items that differ', () => {
    expect(twistItems()).toEqual(expect.arrayContaining(['eggshells', 'meat-bones', 'mirror', 'cling-film']));
    expect(cityTwists('wien', 'eggshells').map((t) => t.city.id)).toEqual(['graz', 'linz']);
    expect(cityTwists('wien', 'battery')).toEqual([]);
  });
});

describe('signature rule for the first-round tip', () => {
  it('picks a rule that really differs from the other cities', () => {
    for (const id of CITY_IDS) {
      const rule = signatureRule(id);
      expect(cityTwists(id, rule.item).length, id).toBeGreaterThan(0);
    }
    // Wien's vegan organic bin is the classic example.
    expect(signatureRule('wien')).toMatchObject({ item: 'eggshells', bin: { kind: 'rest' } });
  });
});

describe('Christmas edition', () => {
  it('is active from 1 December to 6 January only', async () => {
    const { xmasActive } = await import('../src/data/seasonal');
    expect(xmasActive('2026-12-01')).toBe(true);
    expect(xmasActive('2026-12-24')).toBe(true);
    expect(xmasActive('2027-01-06')).toBe(true);
    expect(xmasActive('2027-01-07')).toBe(false);
    expect(xmasActive('2026-11-30')).toBe(false);
  });

  it('adds festive items to the pool only during the event', async () => {
    const { poolFor } = await import('../src/data/cities');
    const { SEASONAL_ITEMS } = await import('../src/data/seasonal');
    const festive = (date: string) => poolFor(CITIES.linz, date).filter((e) => SEASONAL_ITEMS.some((s) => s.id === e.id)).length;
    expect(festive('2026-11-15')).toBe(0);
    expect(festive('2026-12-20')).toBeGreaterThan(SEASONAL_ITEMS.length);
    expect(poolFor(CITIES.linz).length).toBe(ITEMS.length);
  });

  it('locks the researched festive rules where the cities differ', () => {
    // Linz: tree in the organic bin; Wien & Graz: collection points.
    expect(CITIES.linz.verdicts['xmas-tree'].bin).toBe('bio');
    expect(CITIES.wien.verdicts['xmas-tree'].bin).toBe('dropoff');
    expect(CITIES.graz.verdicts['xmas-tree'].bin).toBe('dropoff');
    // Linz: candle remains to the ASZ; Wien: general waste.
    expect(CITIES.linz.verdicts['candle-wax'].bin).toBe('dropoff');
    expect(CITIES.wien.verdicts['candle-wax'].bin).toBe('rest');
    // Baubles are never Altglas.
    for (const id of CITY_IDS) expect(CITIES[id].verdicts['glass-bauble'].bin).toBe('rest');
  });
});
