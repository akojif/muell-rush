/**
 * Daily-challenge streak, computed from the dates a player finished the daily
 * challenge (UTC `YYYY-MM-DD`, the same calendar the daily seed uses).
 *
 * One missed day per ISO week (Mon–Sun) is bridged automatically by a "streak
 * freeze", so a single busy day doesn't wipe out a long streak. Nothing extra
 * is stored: the streak is always derived from the play dates.
 */

export interface StreakInfo {
  /** Days in the current streak (0 if broken). */
  current: number;
  /** Longest streak ever, with the same freeze rule. */
  best: number;
  playedToday: boolean;
  /** The streak is alive but ends unless the player plays today. */
  atRisk: boolean;
  /** Days bridged by a freeze inside the current streak. */
  freezesUsed: number;
}

const DAY = 86_400_000;
const toDay = (date: string) => Math.round(Date.parse(`${date}T00:00:00Z`) / DAY);

/** ISO week id (Monday-based) for a day number, so each week has one freeze. */
function weekOf(day: number): number {
  // 1970-01-01 was a Thursday; shift so weeks start on Monday.
  return Math.floor((day + 3) / 7);
}

/** Length of the run that ends on `end`, walking back over played days and single-day gaps (one per week). */
function runEndingAt(end: number, played: Set<number>): { length: number; freezes: number } {
  let length = 0;
  let freezes = 0;
  const frozenWeeks = new Set<number>();
  let day = end;
  while (true) {
    if (played.has(day)) {
      length++;
      day--;
      continue;
    }
    // A single missed day between two played days can be bridged once per week.
    const bridgeable = played.has(day - 1) && length > 0 && !frozenWeeks.has(weekOf(day));
    if (!bridgeable) break;
    frozenWeeks.add(weekOf(day));
    freezes++;
    day--;
  }
  return { length, freezes };
}

export function dailyStreak(dates: readonly string[], today: string): StreakInfo {
  const played = new Set(dates.map(toDay));
  const now = toDay(today);
  const playedToday = played.has(now);

  // Today not played yet: the streak still counts if it reaches yesterday (or the day before, via a freeze).
  let current = 0;
  let freezesUsed = 0;
  if (playedToday) {
    ({ length: current, freezes: freezesUsed } = runEndingAt(now, played));
  } else if (played.has(now - 1)) {
    ({ length: current, freezes: freezesUsed } = runEndingAt(now - 1, played));
  } else if (played.has(now - 2)) {
    // Yesterday was missed; today's play would bridge it with this week's freeze.
    const run = runEndingAt(now - 2, played);
    const freezeFree = !frozenInRun(now - 2, run.length, played, weekOf(now - 1));
    if (freezeFree) ({ length: current, freezes: freezesUsed } = run);
  }

  let best = current;
  for (const day of played) {
    if (!played.has(day + 1)) best = Math.max(best, runEndingAt(day, played).length);
  }

  return { current, best, playedToday, atRisk: current > 0 && !playedToday, freezesUsed };
}

/** Whether the run ending at `end` already used the freeze of `week`. */
function frozenInRun(end: number, length: number, played: Set<number>, week: number): boolean {
  let counted = 0;
  for (let day = end; counted < length; day--) {
    if (played.has(day)) counted++;
    else if (weekOf(day) === week) return true;
  }
  return false;
}
