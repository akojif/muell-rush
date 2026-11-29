import type { City, CityId, StreamKind } from '../../../data/types';
import { CITIES, CITY_IDS } from '../../../data/cities';
import { ITEMS } from '../../../data/items';

/** Data derived for the city select screen. Pure, so it is unit-tested. */

export interface CityStat {
  kind: StreamKind;
  count: number;
  /** 0–1, relative to the city with the most items in this bin. */
  level: number;
}

const STAT_KINDS: StreamKind[] = ['bio', 'rest', 'packaging'];

/** "Character stats" for the city select: how many of the 51 items each bin takes. */
export function cityStats(id: CityId): CityStat[] {
  const count = (city: City, kind: StreamKind) => ITEMS.filter((item) => city.verdicts[item.id].bin === kind).length;
  return STAT_KINDS.map((kind) => {
    const max = Math.max(...CITY_IDS.map((c) => count(CITIES[c], kind)));
    const value = count(CITIES[id], kind);
    return { kind, count: value, level: max ? value / max : 0 };
  });
}
