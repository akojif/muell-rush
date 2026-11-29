import { ROUND_SECONDS, type RoundState } from '../session';
import type { HudSnapshot } from './types';

/** Quantised HUD values, so the UI only re-renders when something visible changes. */
export function snapshotHud(s: RoundState): HudSnapshot {
  const timed = Number.isFinite(s.timeLeft);
  return {
    score: s.score,
    seconds: timed ? Math.ceil(s.timeLeft) : 0,
    timeFraction: timed ? Math.round((s.timeLeft / ROUND_SECONDS) * 200) / 200 : 1,
    lives: s.lives,
    combo: s.combo,
    cleanStreak: Math.ceil(s.cleanStreakLeft * 10) / 10,
    slow: Math.ceil(s.slowLeft),
    helperReady: s.helperReady,
  };
}

export function hudEquals(a: HudSnapshot | null, b: HudSnapshot): boolean {
  if (!a) return false;
  return (Object.keys(b) as (keyof HudSnapshot)[]).every((key) => a[key] === b[key]);
}
