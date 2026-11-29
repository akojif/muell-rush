import type { CityId, ItemId } from '../data/types';
import { isCityId } from '../data/cities';
import { isItemId } from '../data/items';
import { AVATARS, defaultSettings, emptyProgress, emptyStats, freshData, type CityProgress, type Data } from './schema';

const asNumber = (v: unknown, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
const asRecord = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {});

/** The 20 items of the original Vienna-only version, by their English name. */
const LEGACY_NAMES: Record<string, ItemId> = {
  'Shampoo bottle': 'shampoo', 'Yoghurt cup': 'yoghurt', 'Food tin': 'food-tin', 'Drink carton': 'drink-carton',
  'Aluminium foil': 'alu-foil', Newspaper: 'newspaper', 'Folded cardboard box': 'cardboard', Notebook: 'notebook',
  'Jam jar': 'jam-jar', 'Wine bottle': 'wine-bottle', 'Banana peel': 'banana', 'Coffee grounds': 'coffee-grounds',
  'Old bread': 'bread', 'Used tissue': 'tissue', 'Greasy pizza box': 'pizza-box', Receipt: 'receipt',
  'Broken drinking glass': 'drinking-glass', 'Leftover cooked pasta': 'cooked-pasta', 'Plastic toy': 'plastic-toy', Eggs: 'eggshells',
};

/** Upgrade a v1 (Vienna-only) save so returning players keep their progress. */
export function migrateV1(raw: unknown): Data {
  const v1 = asRecord(raw);
  const data = freshData();
  for (const [id, value] of Object.entries(asRecord(v1.players))) {
    const p = asRecord(value);
    const s = asRecord(p.stats);
    const settings = asRecord(p.settings);
    const legacyIds = (list: unknown) => (Array.isArray(list) ? list : []).map((n) => LEGACY_NAMES[String(n)]).filter((x): x is ItemId => !!x);
    const missed: Partial<Record<ItemId, number>> = {};
    for (const [name, count] of Object.entries(asRecord(s.missedCounts))) {
      const itemId = LEGACY_NAMES[name];
      if (itemId) missed[itemId] = asNumber(count);
    }
    const dailyBest: Record<string, number> = {};
    for (const [date, score] of Object.entries(asRecord(s.dailyBestScores))) dailyBest[date] = asNumber(score);
    const wien: CityProgress = {
      bestScore: asNumber(s.bestScore), gamesPlayed: asNumber(s.gamesPlayed),
      correct: asNumber(s.totalItemsSorted), attempts: asNumber(s.attempts),
      collection: [...new Set(legacyIds(s.collection))], missed, dailyBest,
    };
    data.players[id] = {
      id, name: String(p.name ?? 'Player').slice(0, 24), avatar: String(p.avatar ?? AVATARS[0]),
      createdAt: new Date().toISOString(),
      settings: {
        ...defaultSettings('wien'),
        sound: settings.sound !== false, vibration: settings.vibration !== false,
        reducedMotion: settings.reducedMotion === true, language: settings.language === 'de' ? 'de' : 'en',
      },
      stats: {
        gamesPlayed: wien.gamesPlayed, totalCorrect: wien.correct, attempts: wien.attempts,
        longestStreak: asNumber(s.longestStreak),
        dailyDates: Array.isArray(s.dailyPlayDates) ? s.dailyPlayDates.map(String) : [],
        achievements: {}, cities: { wien },
      },
    };
  }
  data.activePlayerId = typeof v1.activePlayerId === 'string' && data.players[v1.activePlayerId] ? v1.activePlayerId : null;
  return data;
}

/** Fill gaps so older or hand-edited saves never crash the UI. */
export function normalise(data: Data): Data {
  for (const player of Object.values(data.players)) {
    const city = isCityId(player.settings?.city) ? player.settings.city : 'wien';
    player.settings = { ...defaultSettings(city), ...player.settings, city };
    player.stats = { ...emptyStats(), ...player.stats };
    for (const [cityId, progress] of Object.entries(player.stats.cities)) {
      if (!isCityId(cityId) || !progress) continue;
      player.stats.cities[cityId] = { ...emptyProgress(), ...progress, collection: (progress.collection ?? []).filter(isItemId) };
    }
  }
  data.leaderboard = (Array.isArray(data.leaderboard) ? data.leaderboard : []).filter((e) => isCityId(e.city));
  return data;
}

