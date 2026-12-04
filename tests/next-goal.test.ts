import { describe, expect, it } from 'vitest';
import { nextGoals, type GoalInput } from '../src/game/nextGoal';
import { emptyProgress, emptyStats } from '../src/storage';
import type { RoundResult } from '../src/game/session';

const TODAY = '2026-12-04';

const result = (over: Partial<RoundResult> = {}): RoundResult => ({
  mode: 'classic', city: 'graz', date: TODAY, won: true, score: 20, correct: 10, attempts: 12,
  accuracy: 83, longestStreak: 6, mistakes: [], correctItems: [], outcomes: [], ...over,
});

function input(over: Partial<GoalInput> = {}): GoalInput {
  const stats = { ...emptyStats(), totalCorrect: 40, achievements: { first10: TODAY } };
  const progress = { ...emptyProgress(), gamesPlayed: 1, collection: Array(30).fill('banana') };
  return { stats: { ...stats, cities: { graz: progress } }, result: result(), progress, previousBest: 0, newBest: true, totalItems: 51, today: TODAY, ...over };
}

describe('next goal', () => {
  it('puts a streak at risk first', () => {
    const base = input();
    const goals = nextGoals({ ...base, stats: { ...base.stats, dailyDates: ['2026-12-02', '2026-12-03'] } });
    expect(goals[0]).toEqual({ kind: 'streakKeep', streak: 2 });
  });

  it('shows how many points beat the best when close', () => {
    const goals = nextGoals(input({ result: result({ score: 18 }), previousBest: 21, newBest: false }));
    expect(goals[0]).toEqual({ kind: 'beatBest', points: 4, best: 21 });
  });

  it('ignores a best that is far away', () => {
    const goals = nextGoals(input({ result: result({ score: 5 }), previousBest: 30, newBest: false }));
    expect(goals.some((g) => g.kind === 'beatBest')).toBe(false);
  });

  it('points at the next streak milestone after today’s daily', () => {
    const base = input({ result: result({ mode: 'daily' }) });
    const goals = nextGoals({ ...base, stats: { ...base.stats, dailyDates: ['2026-12-03', TODAY] } });
    expect(goals[0]).toEqual({ kind: 'streakNext', days: 1, target: 3 });
  });

  it('suggests another city for City hopper', () => {
    expect(nextGoals(input())).toContainEqual({ kind: 'newCity', left: 2 });
  });

  it('always has a fallback goal: cards left', () => {
    const base = input();
    const goals = nextGoals({ ...base, stats: { ...base.stats, achievements: { ...base.stats.achievements, cityHopper: TODAY } } });
    expect(goals).toEqual([{ kind: 'cards', left: 21 }]);
  });

  it('returns at most two goals', () => {
    const base = input({ result: result({ score: 30 }), previousBest: 32, newBest: false });
    expect(nextGoals({ ...base, stats: { ...base.stats, dailyDates: ['2026-12-03'] } })).toHaveLength(2);
  });
});
