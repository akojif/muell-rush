import type { Bin, City, CityId, ItemDef, ItemId, StreamKind, Verdict } from '../types';
import { ITEMS } from '../items';
import { SEASONAL_ITEMS, SEASONAL_WEIGHT, xmasActive } from '../seasonal';
import type { PoolEntry } from '../../game/session';
import { wien } from './wien';
import { graz } from './graz';
import { linz } from './linz';

export const CITIES: Record<CityId, City> = { wien, graz, linz };
export const CITY_IDS: readonly CityId[] = ['wien', 'graz', 'linz'];

export function isCityId(value: unknown): value is CityId {
  return typeof value === 'string' && (CITY_IDS as readonly string[]).includes(value);
}

export function cityById(id: CityId): City {
  return CITIES[id];
}

export function binOf(city: City, kind: StreamKind): Bin {
  const bin = city.bins.find((b) => b.kind === kind);
  if (!bin) throw new Error(`${city.id} has no ${kind} bin`);
  return bin;
}

export function verdictOf(city: City, id: ItemId): Verdict {
  return city.verdicts[id];
}

/** Every item with its correct bin in this city. */
export function poolFor(city: City, date?: string): PoolEntry[] {
  // During the Christmas edition, festive items join the pool (weighted so they show up often enough).
  const festive = date && xmasActive(date) ? SEASONAL_ITEMS.flatMap((item) => Array<ItemDef>(SEASONAL_WEIGHT).fill(item)) : [];
  return [...ITEMS, ...festive].map((item) => {
    const verdict = city.verdicts[item.id];
    return verdict.alsoOk ? { id: item.id, bin: verdict.bin, alsoOk: verdict.alsoOk } : { id: item.id, bin: verdict.bin };
  });
}

/** How the other cities sort this item, when it differs. Powers the "city twist" hints. */
export function cityTwists(cityId: CityId, id: ItemId): { city: City; bin: Bin }[] {
  const home = CITIES[cityId].verdicts[id].bin;
  return CITY_IDS.filter((other) => other !== cityId)
    .map((other) => CITIES[other])
    .filter((other) => other.verdicts[id].bin !== home)
    .map((other) => ({ city: other, bin: binOf(other, other.verdicts[id].bin) }));
}

/** Items shown first when introducing a city: the best-known differences. */
const SIGNATURE: readonly ItemId[] = ['eggshells', 'meat-bones', 'cooked-pasta', 'mirror', 'kitchen-roll', 'cling-film'];

/**
 * One rule where this city differs from both others (or at least one), for the
 * first-round tip, e.g. Wien: eggshells → general waste.
 */
export function signatureRule(cityId: CityId): { item: ItemId; bin: Bin } {
  const city = CITIES[cityId];
  const candidates = [...SIGNATURE, ...twistItems().filter((id) => !SIGNATURE.includes(id))];
  const unique = candidates.find((id) => cityTwists(cityId, id).length === CITY_IDS.length - 1);
  const item = unique ?? candidates.find((id) => cityTwists(cityId, id).length > 0) ?? candidates[0] ?? 'eggshells';
  return { item, bin: binOf(city, city.verdicts[item].bin) };
}

/** Items whose correct bin is not the same in all three cities. */
export function twistItems(): ItemId[] {
  return ITEMS.filter((item) => new Set(CITY_IDS.map((c) => CITIES[c].verdicts[item.id].bin)).size > 1).map((item) => item.id);
}
