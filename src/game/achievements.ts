import type { CityId, Localized } from '../data/types';
import { CITIES, CITY_IDS } from '../data/cities';
import { ITEMS } from '../data/items';
import type { RoundResult } from './session';
import type { PlayerStats } from '../storage';
import { dailyStreak } from './streak';
import { isSeasonal } from '../data/seasonal';

export type AchievementId =
  | 'first10' | 'perfectRound' | 'tenStreak' | 'restMaster' | 'dailyPlayer'
  | 'cityHopper' | 'fullDeck' | 'score40' | 'hundredSorted'
  | 'streak3' | 'streak7' | 'streak30' | 'festive';

export interface Achievement {
  id: AchievementId;
  icon: string;
  name: Localized;
  hint: Localized;
  check(stats: PlayerStats, result: RoundResult): boolean;
}

const streakOf = (s: PlayerStats, r: RoundResult) => dailyStreak(s.dailyDates, r.date).current;

const restItems = (city: CityId) => ITEMS.filter((item) => CITIES[city].verdicts[item.id].bin === 'rest').map((item) => item.id);

export const ACHIEVEMENTS: readonly Achievement[] = [
  {
    id: 'first10', icon: '🌱', name: { de: 'Die ersten 10', en: 'First 10' }, hint: { de: 'Sortiere 10 Teile richtig.', en: 'Sort 10 items correctly.' },
    check: (s) => s.totalCorrect >= 10,
  },
  {
    id: 'hundredSorted', icon: '💯', name: { de: 'Hundert sauber', en: 'Clean hundred' }, hint: { de: 'Sortiere insgesamt 100 Teile richtig.', en: 'Sort 100 items correctly in total.' },
    check: (s) => s.totalCorrect >= 100,
  },
  {
    id: 'perfectRound', icon: '✨', name: { de: 'Perfekte Runde', en: 'Perfect round' }, hint: { de: 'Beende eine 60-Sekunden-Runde ohne Fehler.', en: 'Finish a 60-second round without a miss.' },
    check: (_s, r) => r.mode !== 'practice' && r.won && r.attempts > 0 && r.mistakes.length === 0,
  },
  {
    id: 'tenStreak', icon: '🔥', name: { de: '10er-Serie', en: '10-streak' }, hint: { de: '10 richtige in Folge.', en: '10 correct in a row.' },
    check: (_s, r) => r.longestStreak >= 10,
  },
  {
    id: 'score40', icon: '🚀', name: { de: 'Turbo-Trenner', en: 'Turbo sorter' }, hint: { de: 'Erreiche 40 Punkte in einer Runde.', en: 'Score 40 points in one round.' },
    check: (_s, r) => r.mode !== 'practice' && r.score >= 40,
  },
  {
    id: 'restMaster', icon: '🗑️', name: { de: 'Restmüll-Profi', en: 'General-waste pro' }, hint: { de: 'Sortiere jede Restmüll-Falle deiner Stadt richtig.', en: 'Correctly sort every general-waste trap in your city.' },
    check: (s, r) => {
      const collected = new Set(s.cities[r.city]?.collection ?? []);
      return restItems(r.city).every((id) => collected.has(id));
    },
  },
  {
    id: 'fullDeck', icon: '🃏', name: { de: 'Volles Trenn-ABC', en: 'Full A–Z' }, hint: { de: 'Sammle alle Karten einer Stadt.', en: 'Collect every card in one city.' },
    check: (s) => CITY_IDS.some((c) => (s.cities[c]?.collection.length ?? 0) >= ITEMS.length),
  },
  {
    id: 'dailyPlayer', icon: '📅', name: { de: 'Täglich dabei', en: 'Daily player' }, hint: { de: 'Spiele die Tagesaufgabe an 3 Tagen.', en: 'Play the daily challenge on 3 days.' },
    check: (s) => s.dailyDates.length >= 3,
  },
  {
    id: 'streak3', icon: '🔥', name: { de: 'Am Ball', en: 'On a roll' }, hint: { de: 'Spiele die Tagesaufgabe 3 Tage in Folge.', en: 'Play the daily challenge 3 days in a row.' },
    check: (s, r) => streakOf(s, r) >= 3,
  },
  {
    id: 'streak7', icon: '🗓️', name: { de: 'Eine Woche sauber', en: 'Clean week' }, hint: { de: 'Spiele die Tagesaufgabe 7 Tage in Folge.', en: 'Play the daily challenge 7 days in a row.' },
    check: (s, r) => streakOf(s, r) >= 7,
  },
  {
    id: 'streak30', icon: '👑', name: { de: 'Trenn-Legende', en: 'Sorting legend' }, hint: { de: 'Spiele die Tagesaufgabe 30 Tage in Folge.', en: 'Play the daily challenge 30 days in a row.' },
    check: (s, r) => streakOf(s, r) >= 30,
  },
  {
    id: 'festive', icon: '🎄', name: { de: 'Weihnachts-Trenner', en: 'Christmas sorter' }, hint: { de: 'Sortiere 5 Weihnachtsteile richtig in einer Runde (nur bis 6. Jänner).', en: 'Sort 5 Christmas items correctly in one round (until 6 January only).' },
    check: (_s, r) => r.correctItems.filter(isSeasonal).length >= 5,
  },
  {
    id: 'cityHopper', icon: '🗺️', name: { de: 'Städte-Hopper', en: 'City hopper' }, hint: { de: 'Spiele in Wien, Graz und Linz.', en: 'Play in Vienna, Graz and Linz.' },
    check: (s) => CITY_IDS.every((c) => (s.cities[c]?.gamesPlayed ?? 0) > 0),
  },
];

export function achievementById(id: AchievementId): Achievement | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
