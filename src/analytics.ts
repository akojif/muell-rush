import { inject, pageview } from '@vercel/analytics';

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
  | 'city';

let started = false;
let last = '';

export function startAnalytics(): void {
  if (started || typeof window === 'undefined') return;
  started = true;
  // Page views are sent manually per screen, not from history changes.
  inject({ disableAutoTrack: true, framework: 'preact' });
}

/** Report a screen as a virtual page view; repeats of the same view are ignored. */
export function trackScreen(view: ScreenView, detail?: string): void {
  if (!started) return;
  const path = view === 'home' ? '/' : `/${view}${detail ? `/${detail}` : ''}`;
  if (path === last) return;
  last = path;
  pageview({ route: detail ? `/${view}/[detail]` : path, path });
}
