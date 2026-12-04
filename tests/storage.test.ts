import { beforeEach, describe, expect, it } from 'vitest';
import { Store, STORAGE_KEY, type Backend } from '../src/storage';
import { ITEMS } from '../src/data/items';
import { CITIES } from '../src/data/cities';
import type { RoundResult } from '../src/game/session';

function memory(): Backend & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return { map, getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v) };
}

const round = (over: Partial<RoundResult> = {}): RoundResult => ({
  mode: 'classic', city: 'wien', date: '2026-11-29', won: true, score: 20, correct: 10, attempts: 10,
  accuracy: 100, longestStreak: 10, mistakes: [], correctItems: [], outcomes: [], ...over,
});

describe('Store', () => {
  let backend: ReturnType<typeof memory>;
  let store: Store;
  beforeEach(() => {
    backend = memory();
    store = new Store(() => backend);
  });

  it('saves per-city progress, bests and achievements', () => {
    const player = store.createPlayer('Sorter', '🐼', { city: 'graz', language: 'de' });
    const rest = ITEMS.filter((i) => CITIES.graz.verdicts[i.id].bin === 'rest').map((i) => i.id);
    const first = store.saveResult(round({ city: 'graz', correctItems: rest }));
    expect(first.newBest).toBe(true);
    expect(first.newAchievements).toEqual(expect.arrayContaining(['first10', 'perfectRound', 'tenStreak', 'restMaster']));
    expect(store.progress(player, 'graz').bestScore).toBe(20);
    expect(store.progress(player, 'wien').bestScore).toBe(0);

    const second = store.saveResult(round({ city: 'graz', score: 15 }));
    expect(second.newBest).toBe(false);
    expect(JSON.parse(backend.map.get(STORAGE_KEY)!).version).toBe(2);
  });

  it('tracks daily bests per date and the daily-player badge', () => {
    const player = store.createPlayer('Daily', '🦊');
    for (const date of ['2026-11-27', '2026-11-28', '2026-11-29']) store.saveResult(round({ mode: 'daily', date, score: 12 }));
    expect(store.progress(player, 'wien').dailyBest['2026-11-28']).toBe(12);
    expect(player.stats.achievements.dailyPlayer).toBeTruthy();
  });

  it('awards city hopper after playing all three cities', () => {
    const player = store.createPlayer('Hopper', '🦊');
    store.saveResult(round({ city: 'wien' }));
    store.saveResult(round({ city: 'graz' }));
    const last = store.saveResult(round({ city: 'linz' }));
    expect(last.newAchievements).toContain('cityHopper');
    expect(player.stats.gamesPlayed).toBe(3);
  });

  it('keeps leaderboards per city and skips practice', () => {
    store.createPlayer('A', '🦊');
    for (let i = 0; i < 12; i++) store.saveResult(round({ city: 'linz', score: i }));
    store.saveResult(round({ city: 'wien', score: 3 }));
    store.saveResult(round({ mode: 'practice', city: 'wien', score: 99 }));
    expect(store.leaderboard('linz')).toHaveLength(10);
    expect(store.leaderboard('linz')[0]?.score).toBe(11);
    expect(store.leaderboard('wien').map((e) => e.score)).toEqual([3]);
  });

  it('migrates a v1 Vienna save', () => {
    backend.setItem('muellrush:v1', JSON.stringify({
      version: 1, activePlayerId: 'p1', leaderboard: [],
      players: { p1: { id: 'p1', name: 'Old', avatar: '🐸', settings: { sound: false, language: 'de' }, stats: { bestScore: 31, gamesPlayed: 4, totalItemsSorted: 40, attempts: 44, longestStreak: 12, collection: ['Banana peel', 'Eggs', 'Unknown'], missedCounts: { Receipt: 3 }, dailyBestScores: { '2026-11-28': 9 }, dailyPlayDates: ['2026-11-28'] } } },
    }));
    const player = store.activePlayer()!;
    expect(player.name).toBe('Old');
    expect(player.settings).toMatchObject({ city: 'wien', sound: false, language: 'de' });
    const wien = store.progress(player, 'wien');
    expect(wien.bestScore).toBe(31);
    expect(wien.collection).toEqual(['banana', 'eggshells']);
    expect(wien.missed.receipt).toBe(3);
    expect(backend.map.has(STORAGE_KEY)).toBe(true);
  });

  it('survives blocked storage', () => {
    const broken = new Store(() => ({ getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } }));
    broken.createPlayer('Ghost', '🦊');
    expect(broken.saveResult(round()).newBest).toBe(true);
  });
});

describe('daily streak achievements', () => {
  it('unlocks On a roll after three daily challenges in a row', () => {
    const backend = memory();
    const store = new Store(() => backend);
    store.createPlayer('Mia', '🦊', { city: 'graz' });
    const day = (date: string) => store.saveResult(round({ mode: 'daily', city: 'graz', date }));
    expect(day('2026-12-02').newAchievements).not.toContain('streak3');
    expect(day('2026-12-03').newAchievements).not.toContain('streak3');
    expect(day('2026-12-04').newAchievements).toContain('streak3');
  });
});

describe('Christmas edition items', () => {
  it('do not count towards the 51-card collection but unlock Christmas sorter', () => {
    const backend = memory();
    const store = new Store(() => backend);
    const player = store.createPlayer('Mia', '🦊', { city: 'linz' });
    const festive = ['xmas-tree', 'wrapping-paper', 'glass-bauble', 'candle-wax', 'cookie-tin'] as const;
    const outcome = store.saveResult(round({ city: 'linz', correctItems: [...festive, 'banana'] }));
    expect(store.progress(store.activePlayer() ?? player, 'linz').collection).toEqual(['banana']);
    expect(outcome.newAchievements).toContain('festive');
  });
});
