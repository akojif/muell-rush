import type { StreamKind } from '../../data/types';
import type { FallingItem, FallingPowerUp } from '../session';
import type { BoardMetrics } from './types';

/** Pure hit-testing and gesture maths. No DOM, so it is unit-testable. */

export interface Point {
  x: number;
  y: number;
}

/** Touch targets are generous: at least 34px, or 80% of the item size. */
export function hitRadius(board: BoardMetrics): number {
  return Math.max(34, board.itemSize * 0.8);
}

export function toBoard(item: { x: number; y: number }, board: BoardMetrics): Point {
  return { x: item.x * board.width, y: item.y * board.height };
}

export function isPowerUpHit(powerUp: FallingPowerUp | null, p: Point, board: BoardMetrics): boolean {
  if (!powerUp) return false;
  const c = toBoard(powerUp, board);
  return Math.hypot(c.x - p.x, c.y - p.y) < hitRadius(board);
}

/**
 * The item closest to a point. The label pill under the emoji counts as part
 * of the item, so the hit area extends downwards by 60% of the item size.
 */
export function findItemAt(items: readonly FallingItem[], p: Point, board: BoardMetrics): FallingItem | undefined {
  let hit: FallingItem | undefined;
  let best = hitRadius(board);
  for (const item of items) {
    const c = toBoard(item, board);
    const dx = c.x - p.x;
    const dy = Math.max(0, c.y - p.y, p.y - c.y - board.itemSize * 0.6);
    const d = Math.hypot(dx, dy);
    if (d < best) {
      best = d;
      hit = item;
    }
  }
  return hit;
}

export interface Velocity {
  vx: number; // px per ms
  vy: number;
}

/** Exponential smoothing so a flick reads the gesture, not one noisy sample. */
export function smoothVelocity(prev: Velocity, dx: number, dy: number, elapsedMs: number): Velocity {
  const dt = Math.max(1, elapsedMs);
  return { vx: prev.vx * 0.4 + (dx / dt) * 0.6, vy: prev.vy * 0.4 + (dy / dt) * 0.6 };
}

/** A recent, fast, downward release counts as a flick. */
export function isFlick(v: Velocity, msSinceLastMove: number): boolean {
  return msSinceLastMove < 80 && v.vy > 0.35 && Math.hypot(v.vx, v.vy) > 0.5;
}

/** Project the flick down to the bin row and pick the closest bin. */
export function flickTarget(centers: readonly { kind: StreamKind; x: number }[], releaseX: number, v: Velocity): StreamKind | null {
  const projectedX = releaseX + v.vx * 220;
  let best: { kind: StreamKind; x: number } | null = null;
  for (const c of centers) if (!best || Math.abs(c.x - projectedX) < Math.abs(best.x - projectedX)) best = c;
  return best?.kind ?? null;
}

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
