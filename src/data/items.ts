import type { ItemDef, ItemId } from './types';
import { SEASONAL_ITEMS } from './seasonal';

/** Shared item catalogue. Which bin an item belongs in is decided per city. */
export const ITEMS: readonly ItemDef[] = [
  { id: 'pet-deposit', emoji: '🥤', name: { de: 'PET-Flasche mit Pfand', en: 'PET bottle (deposit)' } },
  { id: 'oil-bottle', emoji: '🫒', name: { de: 'Speiseöl-Plastikflasche', en: 'Plastic oil bottle' } },
  { id: 'shampoo', emoji: '🧴', name: { de: 'Shampooflasche', en: 'Shampoo bottle' } },
  { id: 'yoghurt', emoji: '🥣', name: { de: 'Joghurtbecher', en: 'Yoghurt cup' } },
  { id: 'cling-film', emoji: '🥪', name: { de: 'Frischhaltefolie', en: 'Cling film' } },
  { id: 'crisp-bag', emoji: '🍟', name: { de: 'Chipssackerl', en: 'Crisp packet' } },
  { id: 'styrofoam', emoji: '🧊', name: { de: 'Styropor-Verpackung', en: 'Styrofoam packaging' } },
  { id: 'food-tin', emoji: '🥫', name: { de: 'Konservendose', en: 'Food tin' } },
  { id: 'can-deposit', emoji: '🥫', name: { de: 'Getränkedose mit Pfand', en: 'Drink can (deposit)' } },
  { id: 'alu-foil', emoji: '🪙', name: { de: 'Alufolie', en: 'Aluminium foil' } },
  { id: 'coffee-capsule', emoji: '🟤', name: { de: 'Alu-Kaffeekapsel', en: 'Alu coffee capsule' } },
  { id: 'bottle-cap', emoji: '🔩', name: { de: 'Kronkorken', en: 'Metal bottle cap' } },
  { id: 'drink-carton', emoji: '🧃', name: { de: 'Getränkekarton', en: 'Drink carton' } },
  { id: 'newspaper', emoji: '📰', name: { de: 'Zeitung', en: 'Newspaper' } },
  { id: 'cardboard', emoji: '📦', name: { de: 'Karton', en: 'Cardboard box' } },
  { id: 'paper-bag', emoji: '🛍️', name: { de: 'Papiersackerl', en: 'Paper bag' } },
  { id: 'notebook', emoji: '📓', name: { de: 'Schulheft', en: 'Notebook' } },
  { id: 'receipt', emoji: '🧾', name: { de: 'Kassabon', en: 'Receipt' } },
  { id: 'pizza-box', emoji: '🍕', name: { de: 'Fettiger Pizzakarton', en: 'Greasy pizza box' } },
  { id: 'kitchen-roll', emoji: '🧻', name: { de: 'Benutzte Küchenrolle', en: 'Used kitchen roll' } },
  { id: 'tissue', emoji: '🤧', name: { de: 'Benutztes Taschentuch', en: 'Used tissue' } },
  { id: 'jam-jar', emoji: '🍯', name: { de: 'Marmeladeglas', en: 'Jam jar' } },
  { id: 'wine-bottle', emoji: '🍾', name: { de: 'Weinflasche', en: 'Wine bottle' } },
  { id: 'beer-bottle', emoji: '🍺', name: { de: 'Grüne Bierflasche (Einweg)', en: 'Green beer bottle (one-way)' } },
  { id: 'drinking-glass', emoji: '🥛', name: { de: 'Kaputtes Trinkglas', en: 'Broken drinking glass' } },
  { id: 'mirror', emoji: '🪞', name: { de: 'Spiegel', en: 'Mirror' } },
  { id: 'mug', emoji: '☕', name: { de: 'Kaputte Kaffeetasse', en: 'Broken ceramic mug' } },
  { id: 'banana', emoji: '🍌', name: { de: 'Bananenschale', en: 'Banana peel' } },
  { id: 'apple-core', emoji: '🍏', name: { de: 'Apfelbutzen', en: 'Apple core' } },
  { id: 'coffee-grounds', emoji: '🫘', name: { de: 'Kaffeesud', en: 'Coffee grounds' } },
  { id: 'tea-bag', emoji: '🍵', name: { de: 'Teebeutel', en: 'Tea bag' } },
  { id: 'eggshells', emoji: '🥚', name: { de: 'Eierschalen', en: 'Eggshells' } },
  { id: 'veg-scraps', emoji: '🥕', name: { de: 'Rohe Gemüsereste', en: 'Raw veg scraps' } },
  { id: 'cooked-pasta', emoji: '🍝', name: { de: 'Gekochte Nudelreste', en: 'Cooked pasta leftovers' } },
  { id: 'meat-bones', emoji: '🍖', name: { de: 'Fleisch & Knochen', en: 'Meat & bones' } },
  { id: 'bread', emoji: '🍞', name: { de: 'Altes Brot', en: 'Old bread' } },
  { id: 'flowers', emoji: '💐', name: { de: 'Verwelkte Blumen', en: 'Wilted flowers' } },
  { id: 'leaves', emoji: '🍂', name: { de: 'Laub', en: 'Fallen leaves' } },
  { id: 'nappy', emoji: '🩲', name: { de: 'Windel', en: 'Nappy' } },
  { id: 'cigarette', emoji: '🚬', name: { de: 'Zigarettenstummel', en: 'Cigarette butt' } },
  { id: 'vacuum-bag', emoji: '🌀', name: { de: 'Staubsaugerbeutel', en: 'Vacuum cleaner bag' } },
  { id: 'cat-litter', emoji: '🐈', name: { de: 'Katzenstreu', en: 'Cat litter' } },
  { id: 'plastic-toy', emoji: '🧸', name: { de: 'Plastikspielzeug', en: 'Plastic toy' } },
  { id: 'toothbrush', emoji: '🪥', name: { de: 'Zahnbürste', en: 'Toothbrush' } },
  { id: 'pen', emoji: '🖊️', name: { de: 'Kugelschreiber', en: 'Ballpoint pen' } },
  { id: 'battery', emoji: '🔋', name: { de: 'Batterie', en: 'Battery' } },
  { id: 'phone', emoji: '📱', name: { de: 'Altes Handy', en: 'Old phone' } },
  { id: 'led-lamp', emoji: '💡', name: { de: 'LED-/Energiesparlampe', en: 'LED / energy-saving bulb' } },
  { id: 'paint', emoji: '🎨', name: { de: 'Farbreste', en: 'Leftover paint' } },
  { id: 'cooking-oil', emoji: '🍳', name: { de: 'Altes Frittierfett', en: 'Used frying oil' } },
  { id: 'medicine', emoji: '💊', name: { de: 'Alte Medikamente', en: 'Old medicine' } },
];

/** Core items plus the seasonal ones (every city has a verdict for all of them). */
export const ALL_ITEMS: readonly ItemDef[] = [...ITEMS, ...SEASONAL_ITEMS];

const BY_ID = new Map(ALL_ITEMS.map((item) => [item.id, item]));

export function itemById(id: ItemId): ItemDef {
  const item = BY_ID.get(id);
  if (!item) throw new Error(`Unknown item ${id}`);
  return item;
}

export function isItemId(value: string): value is ItemId {
  return BY_ID.has(value as ItemId);
}
