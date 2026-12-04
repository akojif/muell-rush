import { describe, expect, it } from 'vitest';
import { dailyShareText, outcomeGrid, shortDate } from '../src/ui/dailyShare';

describe('daily share text', () => {
  it('formats dates per language', () => {
    expect(shortDate('2026-12-04', 'de')).toBe('4.12.');
    expect(shortDate('2026-12-04', 'en')).toBe('4 Dec');
  });

  it('draws ten squares per row and caps long rounds', () => {
    expect(outcomeGrid([true, false, true])).toBe('🟩🟥🟩');
    const grid = outcomeGrid(Array.from({ length: 45 }, (_, i) => i % 7 !== 0)).split('\n');
    expect(grid).toHaveLength(4);
    expect(grid[3]).toMatch(/ \+5$/);
  });

  it('builds a Wordle-style message with streak and link', () => {
    const text = dailyShareText({ city: 'Graz', date: '2026-12-04', score: 23, outcomes: [true, true, false], streak: 5, lang: 'de' });
    expect(text).toBe('Müll Rush Graz · 4.12.\n🟩🟩🟥\n23 Punkte · 🔥 5\nhttps://muell-rush.vercel.app');
  });

  it('leaves out a one-day streak', () => {
    const text = dailyShareText({ city: 'Wien', date: '2026-12-04', score: 3, outcomes: [true], streak: 1, lang: 'en' });
    expect(text).not.toContain('🔥');
  });
});
