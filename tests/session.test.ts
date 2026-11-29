import { describe, expect, it } from 'vitest';
import { GameSession, CLEAN_STREAK_SECONDS, type PoolEntry } from '../src/game/session';
import { CITIES, CITY_IDS, poolFor } from '../src/data/cities';
import type { CityId, GameMode } from '../src/data/types';

function session(mode: GameMode, city: CityId = 'wien', random?: () => number) {
  return new GameSession({ mode, city, pool: poolFor(CITIES[city]), date: '2026-11-29', random });
}

/** Play a whole timed round, sorting every item perfectly. */
function playPerfect(game: GameSession) {
  game.start();
  let sawDouble = false;
  for (let frame = 0; frame < 2000 && game.state.phase !== 'finished'; frame++) {
    game.tick(0.05);
    if (game.state.roundTime >= 30 && game.state.items.length === 2) sawDouble = true;
    for (const item of [...game.state.items]) game.sort(item.bin, item.key);
  }
  return sawDouble;
}

describe('timed modes', () => {
  it.each(CITY_IDS)('classic: a perfect 60-second round in %s', (city) => {
    const game = session('classic', city, () => 0.1);
    const sawDouble = playPerfect(game);
    const result = game.result();
    expect(game.state.phase).toBe('finished');
    expect(result).toMatchObject({ won: true, accuracy: 100, city, mode: 'classic' });
    expect(game.state.lives).toBe(3);
    expect(result.correct).toBeGreaterThan(20);
    expect(sawDouble).toBe(true);
  });

  it('daily: the same city and date give the same item sequence', () => {
    const order = (city: CityId, date: string) => {
      const g = new GameSession({ mode: 'daily', city, pool: poolFor(CITIES[city]), date });
      g.start();
      const ids: string[] = [];
      for (let i = 0; i < 30; i++) {
        const item = g.state.items[0]!;
        ids.push(item.id);
        g.sort(item.bin, item.key);
        g.tick(0.01);
      }
      return ids;
    };
    expect(order('graz', '2026-11-29')).toEqual(order('graz', '2026-11-29'));
    expect(order('graz', '2026-11-29')).not.toEqual(order('graz', '2026-11-30'));
    expect(order('graz', '2026-11-29')).not.toEqual(order('linz', '2026-11-29'));
  });

  it('losing three lives ends the round early', () => {
    const game = session('classic');
    game.start();
    for (let i = 0; i < 3; i++) {
      const item = game.state.items[0]!;
      game.sort(item.bin === 'rest' ? 'paper' : 'rest', item.key);
      game.tick(0.01);
    }
    expect(game.state.phase).toBe('finished');
    expect(game.result().won).toBe(false);
    expect(game.result().mistakes).toHaveLength(3);
  });

  it('an item that hits the ground costs a life', () => {
    const game = session('classic');
    game.start();
    for (let i = 0; i < 200 && game.state.lives === 3; i++) game.tick(0.05);
    expect(game.state.lives).toBe(2);
    expect(game.state.mistakes[0]?.chosen).toBeNull();
  });

  it('five correct sorts trigger the clean-streak multiplier', () => {
    const game = session('classic', 'wien', () => 0.8);
    game.start();
    for (let i = 0; i < 5; i++) {
      const item = game.state.items[0]!;
      item.y = 0.5;
      game.sort(item.bin, item.key);
      game.tick(0.01);
    }
    expect(game.state.cleanStreakLeft).toBeGreaterThan(CLEAN_STREAK_SECONDS - 0.1);
    expect(game.state.score).toBeGreaterThanOrEqual(8);
  });

  it('power-ups apply their effects', () => {
    const game = session('classic');
    game.start();
    game.state.lives = 2;
    game.state.powerUp = { kind: 'life', x: 0.5, y: 0.2 };
    expect(game.catchPowerUp()).toBe('life');
    expect(game.state.lives).toBe(3);

    game.state.powerUp = { kind: 'slow', x: 0.5, y: 0.2 };
    game.catchPowerUp();
    const before = game.state.items[0]!.y;
    game.tick(1);
    expect(game.state.items[0]!.y - before).toBeCloseTo(0.09, 5);

    game.state.items = [];
    game.state.powerUp = { kind: 'helper', x: 0.5, y: 0.2 };
    game.catchPowerUp();
    game.tick(0.1);
    expect(game.state.items[0]!.helperAt).not.toBeNull();
    game.tick(0.6);
    expect(game.drainResolutions().some((r) => r.helper && r.correct)).toBe(true);
  });
});

describe('practice', () => {
  it('pauses after every item and never costs lives', () => {
    const game = session('practice', 'linz', () => 0.3);
    game.start();
    const first = game.state.items[0]!;
    game.sort(first.bin === 'rest' ? 'paper' : 'rest', first.key);
    expect(game.state.phase).toBe('review');
    expect(game.state.review?.correct).toBe(false);
    expect(game.state.lives).toBe(Infinity);
    game.tick(5); // frozen while reviewing
    expect(game.state.roundTime).toBe(0);
    expect(game.next()).toBe(true);
    const second = game.state.items[0]!;
    game.sort(second.bin, second.key);
    expect(game.state.review?.correct).toBe(true);
    game.finish();
    expect(game.result()).toMatchObject({ mode: 'practice', won: true, correct: 1, attempts: 2 });
  });
});

describe('alternative bins', () => {
  it('accepts a bin listed in alsoOk', () => {
    const pool: PoolEntry[] = [{ id: 'kitchen-roll', bin: 'bio', alsoOk: ['rest'] }];
    const game = new GameSession({ mode: 'classic', city: 'linz', pool, date: '2026-11-29' });
    game.start();
    expect(game.sort('rest')?.correct).toBe(true);
    game.tick(0.01);
    expect(game.sort('paper')?.correct).toBe(false);
  });
});
