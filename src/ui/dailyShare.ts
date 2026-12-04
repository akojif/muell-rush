import type { Lang } from '../data/types';

export const SHARE_URL = 'https://muell-rush.vercel.app';

const ROW = 10;
const MAX_SQUARES = 40;

/** "4.12." in German, "4 Dec" in English, from a UTC `YYYY-MM-DD`. */
export function shortDate(date: string, lang: Lang): string {
  const [, m, d] = date.split('-').map(Number);
  if (!m || !d) return date;
  if (lang === 'de') return `${d}.${m}.`;
  const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1];
  return `${d} ${month}`;
}

/** 🟩/🟥 per sorted item, ten per row, capped so the message stays short. */
export function outcomeGrid(outcomes: readonly boolean[]): string {
  const shown = outcomes.slice(0, MAX_SQUARES).map((ok) => (ok ? '🟩' : '🟥'));
  const rows: string[] = [];
  for (let i = 0; i < shown.length; i += ROW) rows.push(shown.slice(i, i + ROW).join(''));
  const extra = outcomes.length - shown.length;
  if (extra > 0 && rows.length) rows[rows.length - 1] += ` +${extra}`;
  return rows.join('\n');
}

/**
 * Wordle-style text for a finished daily challenge. Everyone in a city got the
 * same items that day, so the grid is directly comparable between friends.
 */
export function dailyShareText(input: {
  city: string;
  date: string;
  score: number;
  outcomes: readonly boolean[];
  streak: number;
  lang: Lang;
}): string {
  const { city, date, score, outcomes, streak, lang } = input;
  const points = lang === 'de' ? 'Punkte' : 'points';
  const streakPart = streak > 1 ? ` · 🔥 ${streak}` : '';
  return [
    `Müll Rush ${city} · ${shortDate(date, lang)}`,
    outcomeGrid(outcomes),
    `${score} ${points}${streakPart}`,
    SHARE_URL,
  ]
    .filter(Boolean)
    .join('\n');
}
