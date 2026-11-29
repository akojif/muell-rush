import type { CityId, GameMode, ItemId, Lang } from '../data/types';
import type { AchievementId } from '../game/achievements';

/** Persisted data shapes and their defaults. Bump the version and add a migration when this changes. */

export const STORAGE_KEY = 'muellrush:v2';
export const LEGACY_KEY = 'muellrush:v1';
export const AVATARS = ['🦊', '🐼', '🐸', '🐱', '🐧', '🦉', '🦔', '🐝'] as const;
export const LEADERBOARD_SIZE = 10;

export interface Settings {
  sound: boolean;
  vibration: boolean;
  reducedMotion: boolean;
  language: Lang;
  city: CityId;
  /** First-round tutorial has been shown. */
  tutorialDone: boolean;
}

export interface CityProgress {
  bestScore: number;
  gamesPlayed: number;
  correct: number;
  attempts: number;
  /** Items correctly sorted at least once in this city. */
  collection: ItemId[];
  missed: Partial<Record<ItemId, number>>;
  dailyBest: Record<string, number>;
}

export interface PlayerStats {
  gamesPlayed: number;
  totalCorrect: number;
  attempts: number;
  longestStreak: number;
  dailyDates: string[];
  achievements: Partial<Record<AchievementId, string>>; // id → ISO date earned
  cities: Partial<Record<CityId, CityProgress>>;
}

export interface Player {
  id: string;
  name: string;
  avatar: string;
  createdAt: string;
  settings: Settings;
  stats: PlayerStats;
}

export interface LeaderboardEntry {
  playerId: string;
  name: string;
  avatar: string;
  score: number;
  mode: Exclude<GameMode, 'practice'>;
  city: CityId;
  date: string;
}

export interface Data {
  version: 2;
  activePlayerId: string | null;
  players: Record<string, Player>;
  leaderboard: LeaderboardEntry[];
}

export interface SaveOutcome {
  newBest: boolean;
  previousBest: number;
  newAchievements: AchievementId[];
}

export interface Backend {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function defaultLanguage(): Lang {
  try {
    return (globalThis.navigator?.language ?? 'de').toLowerCase().startsWith('de') ? 'de' : 'en';
  } catch {
    return 'de';
  }
}

export function defaultSettings(city: CityId = 'wien'): Settings {
  return { sound: true, vibration: true, reducedMotion: false, language: defaultLanguage(), city, tutorialDone: false };
}

export function emptyProgress(): CityProgress {
  return { bestScore: 0, gamesPlayed: 0, correct: 0, attempts: 0, collection: [], missed: {}, dailyBest: {} };
}

export function emptyStats(): PlayerStats {
  return { gamesPlayed: 0, totalCorrect: 0, attempts: 0, longestStreak: 0, dailyDates: [], achievements: {}, cities: {} };
}

export const freshData = (): Data => ({ version: 2, activePlayerId: null, players: {}, leaderboard: [] });


