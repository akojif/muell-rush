import type { AchievementId } from './achievements';
import type { RoundResult } from './session';
import type { CityProgress, PlayerStats } from '../storage';
import { dailyStreak } from './streak';
import { CITY_IDS } from '../data/cities';

/**
 * "Next goal" for the results screen: always end a round with a target that is
 * within reach, so there's a reason for one more round (or to come back).
 * Pure: everything comes from data the game already stores.
 */
export type Goal =
  | { kind: 'streakKeep'; streak: number }
  | { kind: 'streakNext'; days: number; target: number }
  | { kind: 'beatBest'; points: number; best: number }
  | { kind: 'achievement'; id: AchievementId; left: number }
  | { kind: 'newCity'; left: number }
  | { kind: 'cards'; left: number };

export interface GoalInput {
  /** Stats after this round was saved. */
  stats: PlayerStats;
  result: RoundResult;
  /** Progress in the round's city, after saving. */
  progress: CityProgress;
  /** Best classic score before this round (from the save outcome). */
  previousBest: number;
  newBest: boolean;
  totalItems: number;
  today: string;
}

const STREAK_TARGETS: readonly [number, AchievementId][] = [[3, 'streak3'], [7, 'streak7'], [30, 'streak30']];

export function nextGoals(input: GoalInput, max = 2): Goal[] {
  const { stats, result, progress, previousBest, newBest, totalItems, today } = input;
  const earned = (id: AchievementId) => Boolean(stats.achievements[id]);
  const goals: Goal[] = [];
  const streak = dailyStreak(stats.dailyDates, today);

  // 1. A streak about to break beats everything.
  if (streak.atRisk) goals.push({ kind: 'streakKeep', streak: streak.current });

  // 2. So close to the personal best.
  if (result.mode === 'classic' && !newBest && previousBest > result.score && previousBest - result.score <= 10) {
    goals.push({ kind: 'beatBest', points: previousBest - result.score + 1, best: previousBest });
  }

  // 3. Next streak milestone, once today's daily is done.
  if (streak.playedToday) {
    const next = STREAK_TARGETS.find(([target, id]) => target > streak.current && !earned(id));
    if (next) goals.push({ kind: 'streakNext', days: next[0] - streak.current, target: next[0] });
  }

  // 4. Achievements within reach.
  if (result.mode === 'classic' && !earned('score40') && result.score >= 25 && result.score < 40) {
    goals.push({ kind: 'achievement', id: 'score40', left: 40 - result.score });
  }
  if (!earned('first10') && stats.totalCorrect < 10) {
    goals.push({ kind: 'achievement', id: 'first10', left: 10 - stats.totalCorrect });
  } else if (!earned('hundredSorted') && stats.totalCorrect >= 70 && stats.totalCorrect < 100) {
    goals.push({ kind: 'achievement', id: 'hundredSorted', left: 100 - stats.totalCorrect });
  }

  // 5. Try another city (City hopper).
  if (!earned('cityHopper')) {
    const played = CITY_IDS.filter((c) => (stats.cities[c]?.gamesPlayed ?? 0) > 0).length;
    if (played > 0 && played < CITY_IDS.length) goals.push({ kind: 'newCity', left: CITY_IDS.length - played });
  }

  // 6. Always available: cards left to collect in this city.
  const cardsLeft = totalItems - progress.collection.length;
  if (cardsLeft > 0) goals.push({ kind: 'cards', left: cardsLeft });

  return goals.slice(0, max);
}
