import { describe, expect, it } from 'vitest';
import { findItemAt, flickTarget, hitRadius, isFlick, isPowerUpHit, smoothVelocity } from '../src/game/engine/geometry';
import { hudEquals, snapshotHud } from '../src/game/engine/hud';
import { GameSession, type FallingItem } from '../src/game/session';
import { CITIES, poolFor } from '../src/data/cities';

const board = { width: 400, height: 800, itemSize: 50 };
const item = (key: number, x: number, y: number): FallingItem => ({ key, id: 'banana', bin: 'bio', x, y, rot: 0, dragging: false, helperAt: null });

describe('hit testing', () => {
  it('uses a generous minimum touch radius', () => {
    expect(hitRadius({ ...board, itemSize: 20 })).toBe(34);
    expect(hitRadius(board)).toBe(40);
  });

  it('finds the closest item and counts the label below it', () => {
    const items = [item(1, 0.25, 0.25), item(2, 0.5, 0.5)];
    expect(findItemAt(items, { x: 100, y: 200 }, board)?.key).toBe(1);
    // 25px below the emoji centre is still within the label area.
    expect(findItemAt(items, { x: 200, y: 425 }, board)?.key).toBe(2);
    expect(findItemAt(items, { x: 390, y: 10 }, board)).toBeUndefined();
  });

  it('detects power-up taps', () => {
    const p = { kind: 'slow' as const, x: 0.5, y: 0.1 };
    expect(isPowerUpHit(p, { x: 210, y: 85 }, board)).toBe(true);
    expect(isPowerUpHit(p, { x: 300, y: 300 }, board)).toBe(false);
    expect(isPowerUpHit(null, { x: 200, y: 80 }, board)).toBe(false);
  });
});

describe('flicks', () => {
  const centers = [{ kind: 'paper' as const, x: 50 }, { kind: 'glass' as const, x: 150 }, { kind: 'rest' as const, x: 250 }];

  it('requires a recent, fast, downward release', () => {
    expect(isFlick({ vx: 0, vy: 0.8 }, 20)).toBe(true);
    expect(isFlick({ vx: 0, vy: 0.8 }, 200)).toBe(false); // finger rested before release
    expect(isFlick({ vx: 0.9, vy: -0.2 }, 20)).toBe(false); // sideways/up
  });

  it('projects the release point toward the bin row', () => {
    expect(flickTarget(centers, 100, { vx: 0.25, vy: 1 })).toBe('glass'); // 100 + 55
    expect(flickTarget(centers, 100, { vx: -1, vy: 1 })).toBe('paper');
    expect(flickTarget([], 100, { vx: 0, vy: 1 })).toBeNull();
  });

  it('smooths velocity samples', () => {
    expect(smoothVelocity({ vx: 1, vy: 0 }, 0, 10, 10)).toEqual({ vx: 0.4, vy: 0.6 });
  });
});

describe('HUD snapshot', () => {
  it('quantises values and detects changes', () => {
    const game = new GameSession({ mode: 'classic', city: 'wien', pool: poolFor(CITIES.wien), date: '2026-11-29', random: () => 0.5 });
    game.start();
    const a = snapshotHud(game.state);
    expect(a).toMatchObject({ score: 0, seconds: 60, lives: 3, timeFraction: 1 });
    game.tick(0.01);
    expect(hudEquals(a, snapshotHud(game.state))).toBe(true); // nothing visible changed
    game.tick(1);
    expect(hudEquals(a, snapshotHud(game.state))).toBe(false);
    expect(hudEquals(null, a)).toBe(false);
  });
});
