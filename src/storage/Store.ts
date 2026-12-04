import type { CityId, GameMode } from '../data/types';
import { isSeasonal } from '../data/seasonal';
import type { RoundResult } from '../game/session';
import { ACHIEVEMENTS, type AchievementId } from '../game/achievements';
import { migrateV1, normalise } from './migrations';
import {
  AVATARS, LEADERBOARD_SIZE, LEGACY_KEY, STORAGE_KEY, defaultSettings, emptyProgress, emptyStats, freshData,
  type Backend, type CityProgress, type Data, type LeaderboardEntry, type Player, type SaveOutcome, type Settings,
} from './schema';

/**
 * All persistence goes through this class. Every read/write is wrapped so the
 * game stays playable when storage is blocked (private mode, full quota, embedded views).
 */
export class Store {
  private cache: Data | null = null;

  constructor(private readonly backend: () => Backend | undefined) {}

  private data(): Data {
    if (this.cache) return this.cache;
    try {
      const store = this.backend();
      const raw = store?.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Data;
        if (parsed?.version === 2 && parsed.players) return (this.cache = normalise(parsed));
      }
      const legacy = store?.getItem(LEGACY_KEY);
      if (legacy) {
        this.cache = normalise(migrateV1(JSON.parse(legacy)));
        this.write();
        return this.cache;
      }
    } catch {
      /* Corrupt or unavailable – start fresh below. */
    }
    return (this.cache = freshData());
  }

  private write(): void {
    try {
      this.backend()?.setItem(STORAGE_KEY, JSON.stringify(this.cache));
    } catch {
      /* Keep the session playable when storage is blocked or full. */
    }
  }

  players(): Player[] {
    return Object.values(this.data().players).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  activePlayer(): Player | null {
    const data = this.data();
    return (data.activePlayerId && data.players[data.activePlayerId]) || null;
  }

  createPlayer(name: string, avatar: string, settings: Partial<Settings> = {}): Player {
    const data = this.data();
    const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const player: Player = {
      id, name: name.trim().slice(0, 24) || 'Player',
      avatar: (AVATARS as readonly string[]).includes(avatar) ? avatar : AVATARS[0],
      createdAt: new Date().toISOString(),
      settings: { ...defaultSettings(), ...settings },
      stats: emptyStats(),
    };
    data.players[id] = player;
    data.activePlayerId = id;
    this.write();
    return player;
  }

  setActive(id: string): Player | null {
    const data = this.data();
    if (!data.players[id]) return null;
    data.activePlayerId = id;
    this.write();
    return data.players[id] ?? null;
  }

  deletePlayer(id: string): void {
    const data = this.data();
    delete data.players[id];
    data.leaderboard = data.leaderboard.filter((e) => e.playerId !== id);
    if (data.activePlayerId === id) data.activePlayerId = Object.keys(data.players)[0] ?? null;
    this.write();
  }

  updateSettings(patch: Partial<Settings>): Settings | null {
    const player = this.activePlayer();
    if (!player) return null;
    player.settings = { ...player.settings, ...patch };
    this.write();
    return player.settings;
  }

  leaderboard(city?: CityId): LeaderboardEntry[] {
    const all = this.data().leaderboard;
    return city ? all.filter((e) => e.city === city) : [...all];
  }

  progress(player: Player, city: CityId): CityProgress {
    return player.stats.cities[city] ?? emptyProgress();
  }

  saveResult(result: RoundResult): SaveOutcome {
    const player = this.activePlayer();
    if (!player) return { newBest: false, previousBest: 0, newAchievements: [] };
    const stats = player.stats;
    const progress = (stats.cities[result.city] ??= emptyProgress());

    stats.gamesPlayed++;
    stats.totalCorrect += result.correct;
    stats.attempts += result.attempts;
    stats.longestStreak = Math.max(stats.longestStreak, result.longestStreak);
    progress.gamesPlayed++;
    progress.correct += result.correct;
    progress.attempts += result.attempts;
    // Seasonal items aren't collection cards, so the 51-card progress stays comparable.
    progress.collection = [...new Set([...progress.collection, ...result.correctItems.filter((id) => !isSeasonal(id))])];
    for (const miss of result.mistakes) progress.missed[miss.id] = (progress.missed[miss.id] ?? 0) + 1;

    let previousBest = 0;
    let newBest = false;
    if (result.mode === 'classic') {
      previousBest = progress.bestScore;
      newBest = result.score > previousBest;
      progress.bestScore = Math.max(previousBest, result.score);
    } else if (result.mode === 'daily') {
      previousBest = progress.dailyBest[result.date] ?? 0;
      newBest = result.score > previousBest;
      progress.dailyBest[result.date] = Math.max(previousBest, result.score);
      if (!stats.dailyDates.includes(result.date)) stats.dailyDates.push(result.date);
    }

    const newAchievements: AchievementId[] = [];
    const today = new Date().toISOString();
    for (const achievement of ACHIEVEMENTS) {
      if (!stats.achievements[achievement.id] && achievement.check(stats, result)) {
        stats.achievements[achievement.id] = today;
        newAchievements.push(achievement.id);
      }
    }

    if (result.mode !== 'practice' && result.attempts > 0) {
      const data = this.data();
      data.leaderboard.push({
        playerId: player.id, name: player.name, avatar: player.avatar, score: result.score,
        mode: result.mode, city: result.city, date: today,
      });
      data.leaderboard.sort((a, b) => b.score - a.score || a.date.localeCompare(b.date));
      // Keep the top entries per city so one city can't push the others out.
      const perCity = new Map<CityId, number>();
      data.leaderboard = data.leaderboard.filter((e) => {
        const n = (perCity.get(e.city) ?? 0) + 1;
        perCity.set(e.city, n);
        return n <= LEADERBOARD_SIZE;
      });
    }
    this.write();
    return { newBest, previousBest, newAchievements };
  }

  /** Tests only. */
  reset(): void {
    this.cache = null;
  }
}

