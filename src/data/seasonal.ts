import type { ItemDef, ItemId } from './types';

/**
 * Christmas edition: festive items mixed into rounds from 1 December to
 * 6 January. They are not part of the 51-card collection, so progress, the
 * Sorting A–Z count and the "Full A–Z" achievement stay comparable all year.
 *
 * Only items with an official rule in all three cities ship (researched Dec 2026;
 * sources are listed on each city). Left out for lack of sources: gift ribbon,
 * Lametta in Wien, Advent wreath, fireworks.
 */
export const SEASONAL_ITEMS: readonly ItemDef[] = [
  { id: 'xmas-tree', emoji: '🎄', name: { de: 'Christbaum (abgeschmückt)', en: 'Christmas tree (undecorated)' } },
  { id: 'wrapping-paper', emoji: '🎁', name: { de: 'Geschenkpapier', en: 'Wrapping paper' } },
  { id: 'glass-bauble', emoji: '🔴', name: { de: 'Kaputte Christbaumkugel', en: 'Broken glass bauble' } },
  { id: 'candle-wax', emoji: '🕯️', name: { de: 'Kerzenreste', en: 'Candle remains' } },
  { id: 'fairy-lights', emoji: '💡', name: { de: 'Lichterkette', en: 'Fairy lights' } },
  { id: 'cookie-tin', emoji: '🍪', name: { de: 'Keksdose aus Blech', en: 'Metal cookie tin' } },
];

const SEASONAL_IDS = new Set<ItemId>(SEASONAL_ITEMS.map((item) => item.id));

export function isSeasonal(id: ItemId): boolean {
  return SEASONAL_IDS.has(id);
}

/** Christmas edition window: 1 Dec – 6 Jan (Heilige Drei Könige), by UTC date `YYYY-MM-DD`. */
export function xmasActive(date: string): boolean {
  const monthDay = date.slice(5);
  return monthDay >= '12-01' || monthDay <= '01-06';
}

/** Festive items appear this many times in the pool, so roughly one in four items is festive. */
export const SEASONAL_WEIGHT = 2;
