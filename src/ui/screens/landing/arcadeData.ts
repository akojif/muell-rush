import type { City, CityId, Lang, StreamKind } from '../../../data/types';
import { CITIES, CITY_IDS, binOf, twistItems } from '../../../data/cities';
import { ITEMS, itemById } from '../../../data/items';

/** Data derived for the arcade screens. Pure, so it is unit-tested. */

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

/** Ticker lines contrasting the cities, e.g. "WIEN: EIERSCHALEN → RESTMÜLL". */
export function rivalryTicker(lang: Lang): { city: City; text: string }[] {
  return twistItems().flatMap((id) =>
    CITY_IDS.map((c) => {
      const city = CITIES[c];
      return { city, text: `${itemById(id).emoji} ${itemById(id).name[lang]} → ${binOf(city, city.verdicts[id].bin).short[lang]}` };
    }),
  );
}

/** Pads a score like an arcade cabinet: 7 → "000007". */
export const arcadeScore = (n: number, digits = 6): string => String(Math.max(0, Math.floor(n))).padStart(digits, '0');
