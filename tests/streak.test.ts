import { describe, expect, it } from 'vitest';
import { dailyStreak } from '../src/game/streak';

// 2026-11-30 is a Monday, 2026-12-04 a Friday, 2026-12-07 the next Monday.
describe('daily streak', () => {
  it('is zero without plays', () => {
    expect(dailyStreak([], '2026-12-04')).toMatchObject({ current: 0, best: 0, playedToday: false, atRisk: false });
  });

  it('counts consecutive days up to today', () => {
    const s = dailyStreak(['2026-12-02', '2026-12-03', '2026-12-04'], '2026-12-04');
    expect(s).toMatchObject({ current: 3, best: 3, playedToday: true, atRisk: false });
  });

  it('stays alive (at risk) until today is played', () => {
    const s = dailyStreak(['2026-12-02', '2026-12-03'], '2026-12-04');
    expect(s).toMatchObject({ current: 2, playedToday: false, atRisk: true });
  });

  it('bridges one missed day per week with a freeze', () => {
    // Mon, Tue, (Wed missed), Thu, Fri
    const s = dailyStreak(['2026-11-30', '2026-12-01', '2026-12-03', '2026-12-04'], '2026-12-04');
    expect(s).toMatchObject({ current: 4, freezesUsed: 1 });
  });

  it('does not bridge two missed days in the same week', () => {
    // Mon, (Tue missed), Wed, (Thu missed), Fri
    const s = dailyStreak(['2026-11-30', '2026-12-02', '2026-12-04'], '2026-12-04');
    expect(s.current).toBe(2);
  });

  it('allows one freeze in each week', () => {
    // Week 1: Thu missed. Week 2: Tue missed.
    const dates = ['2026-12-02', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-09'];
    expect(dailyStreak(dates, '2026-12-09')).toMatchObject({ current: 6, freezesUsed: 2 });
  });

  it('breaks after two missed days in a row', () => {
    expect(dailyStreak(['2026-11-30', '2026-12-01', '2026-12-04'], '2026-12-04').current).toBe(1);
  });

  it('keeps the streak alive when yesterday was missed but a freeze is left', () => {
    const s = dailyStreak(['2026-12-01', '2026-12-02'], '2026-12-04');
    expect(s).toMatchObject({ current: 2, atRisk: true });
  });

  it('is broken after three days away', () => {
    expect(dailyStreak(['2026-12-01'], '2026-12-04').current).toBe(0);
  });

  it('remembers the best streak', () => {
    const old = ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04', '2026-11-05'];
    expect(dailyStreak([...old, '2026-12-04'], '2026-12-04')).toMatchObject({ current: 1, best: 5 });
  });
});
