import { inject, pageview } from '@vercel/analytics';
import { STORAGE_KEY } from './storage';

/**
 * Cookie-free page analytics (Vercel Web Analytics).
 *
 * The app has a single URL, so each screen is reported as a virtual page view
 * (`/`, `/select`, `/profile`, `/play/classic`, …). Page views are on Vercel's
 * free plan, and the screen sequence is enough to see the funnel:
 * home → city select → profile → first round. Never send names or other
 * personal data here.
 */

export type ScreenView =
  | 'home'
  | 'select'
  | 'profile'
  | 'menu'
  | 'play'
  | 'results'
  | 'az'
  | 'leaderboard'
  | 'player-profile'
  | 'settings'
  | 'players'
  | 'city'
  | 'install';

const LAST_VISIT_KEY = 'muellrush:lastVisit';
const SESSION_KEY = 'muellrush:visitTracked';

/** Return-rate bucket from the days since the last visit on this device. */
export function visitBucket(lastVisit: string | null, today: string, hasSavedGame = false): string {
  // Players from before visit tracking have a save but no last-visit date.
  if (!lastVisit) return hasSavedGame ? 'back-unknown' : 'first';
  const days = Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${lastVisit}T00:00:00Z`)) / 86_400_000);
  if (!Number.isFinite(days) || days < 0) return 'first';
  if (days === 0) return 'same-day';
  if (days === 1) return 'back-1d';
  if (days <= 7) return 'back-2-7d';
  return 'back-8d-plus';
}

let started = false;
let last = '';

export function startAnalytics(): void {
  if (started || typeof window === 'undefined') return;
  started = true;
  // Page views are sent manually per screen, not from history changes.
  inject({ disableAutoTrack: true, framework: 'preact' });
  trackVisit();
}

/**
 * One anonymous page view per browser session: `/visit/first`, `/visit/back-1d`, …
 * Only the bucket is sent; the last-visit date stays on the device.
 */
function trackVisit(): void {
  try {
    if (sessionStorage.getItem(SESSION_KEY)) return;
    sessionStorage.setItem(SESSION_KEY, '1');
    const today = new Date().toISOString().slice(0, 10);
    const bucket = visitBucket(localStorage.getItem(LAST_VISIT_KEY), today, localStorage.getItem(STORAGE_KEY) !== null);
    localStorage.setItem(LAST_VISIT_KEY, today);
    pageview({ route: '/visit/[bucket]', path: `/visit/${bucket}` });
  } catch {
    // Storage blocked (private mode): skip, the game works without it.
  }
}

/** Report a screen as a virtual page view; repeats of the same view are ignored. */
export function trackScreen(view: ScreenView, detail?: string): void {
  if (!started) return;
  const path = view === 'home' ? '/' : `/${view}${detail ? `/${detail}` : ''}`;
  if (path === last) return;
  last = path;
  pageview({ route: detail ? `/${view}/[detail]` : path, path });
}
