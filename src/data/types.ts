export type Lang = 'de' | 'en';
export type CityId = 'wien' | 'graz' | 'linz';
export type GameMode = 'classic' | 'practice' | 'daily';

/** A string available in both supported languages. */
export interface Localized {
  de: string;
  en: string;
}

/**
 * The kind of waste stream. Each city exposes a subset of these as its bins,
 * so a kind is also the bin id inside one city.
 */
export type StreamKind =
  | 'packaging' // Gelbe Tonne / Gelber Sack / Leichtverpackung
  | 'metal' // Metallverpackung (where collected separately)
  | 'paper' // Altpapier
  | 'glass' // Altglas
  | 'bio' // Biotonne
  | 'rest' // Restmüll
  | 'deposit' // Pfand – take back to the shop
  | 'dropoff'; // Mistplatz / Recyclingcenter / Altstoffsammelzentrum

export interface Bin {
  kind: StreamKind;
  /** Full local name, e.g. "Gelbe Tonne". */
  name: Localized;
  /** Short label that fits a bin tile on a phone. */
  short: Localized;
  color: string;
  icon: string;
  /** One line: what belongs in here. */
  description: Localized;
  /** Kerbside, street container or drop-off point. */
  where: Localized;
}

export interface ItemDef {
  id: ItemId;
  emoji: string;
  name: Localized;
}

export interface Verdict {
  bin: StreamKind;
  tip: Localized;
  /** Other bins the city's own sources also accept (official guidance conflicts). */
  alsoOk?: StreamKind[];
}

export type PowerUpKind = 'slow' | 'life' | 'helper';

export interface PowerUpFlavour {
  emoji: string;
  name: Localized;
  effect: Localized;
}

export interface Source {
  label: string;
  url: string;
}

export interface City {
  id: CityId;
  name: Localized;
  /** Province, shown under the city name. */
  region: Localized;
  tagline: Localized;
  /** Accent colour used to personalise the UI. */
  accent: string;
  /** Who empties the bins ("die 48er"). */
  crew: Localized;
  /** Results title after a bad round, grammatically right for the crew. */
  crewSad: Localized;
  bins: Bin[];
  verdicts: Record<ItemId, Verdict>;
  facts: Localized[];
  powerUps: Record<PowerUpKind, PowerUpFlavour>;
  sources: Source[];
}

/** Ids of every item in the shared catalogue. */
export type ItemId =
  | 'pet-deposit'
  | 'oil-bottle'
  | 'shampoo'
  | 'yoghurt'
  | 'cling-film'
  | 'crisp-bag'
  | 'styrofoam'
  | 'food-tin'
  | 'can-deposit'
  | 'alu-foil'
  | 'coffee-capsule'
  | 'bottle-cap'
  | 'drink-carton'
  | 'newspaper'
  | 'cardboard'
  | 'paper-bag'
  | 'notebook'
  | 'receipt'
  | 'pizza-box'
  | 'kitchen-roll'
  | 'tissue'
  | 'jam-jar'
  | 'wine-bottle'
  | 'beer-bottle'
  | 'drinking-glass'
  | 'mirror'
  | 'mug'
  | 'banana'
  | 'apple-core'
  | 'coffee-grounds'
  | 'tea-bag'
  | 'eggshells'
  | 'veg-scraps'
  | 'cooked-pasta'
  | 'meat-bones'
  | 'bread'
  | 'flowers'
  | 'leaves'
  | 'nappy'
  | 'cigarette'
  | 'vacuum-bag'
  | 'cat-litter'
  | 'plastic-toy'
  | 'toothbrush'
  | 'pen'
  | 'battery'
  | 'phone'
  | 'led-lamp'
  | 'paint'
  | 'cooking-oil'
  | 'medicine'
  // Seasonal (Christmas edition, see data/seasonal.ts)
  | 'xmas-tree'
  | 'wrapping-paper'
  | 'glass-bauble'
  | 'candle-wax'
  | 'fairy-lights'
  | 'cookie-tin';
