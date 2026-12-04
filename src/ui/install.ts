/**
 * "Add to home screen" prompt. Installed players come back far more often, and
 * the app already works offline.
 *
 * - Android / desktop Chrome & Edge fire `beforeinstallprompt`; we keep it and
 *   show the native dialog when the player taps "Install".
 * - iPhone / iPad Safari has no such event, so we show a short Share → Add to
 *   Home Screen guide instead.
 * - Already installed (standalone) or other browsers: nothing.
 */

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type InstallKind = 'native' | 'ios';

const DISMISSED_KEY = 'muellrush:installDismissed';
const REASK_AFTER_DAYS = 14;
const MIN_GAMES = 2;

let deferred: InstallPromptEvent | null = null;

/**
 * Call once at startup. An inline script in index.html already catches the
 * event if the browser fires it before this module loads.
 */
export function captureInstallPrompt(): void {
  if (typeof window === 'undefined') return;
  const early = (window as { __installPrompt?: InstallPromptEvent }).__installPrompt;
  if (early) deferred = early;
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferred = event as InstallPromptEvent;
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
  });
}

function isStandalone(): boolean {
  return window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
}

function isIosSafari(): boolean {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
  // In-app browsers (Instagram, Chrome on iOS…) can't add to the home screen.
  return ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|Instagram|FBAN|FBAV/.test(ua);
}

/** Pure decision: offer after a few games, never twice within two weeks. */
export function shouldOfferInstall(gamesPlayed: number, dismissedAt: string | null, now: Date): boolean {
  if (gamesPlayed < MIN_GAMES) return false;
  if (!dismissedAt) return true;
  const days = (now.getTime() - Date.parse(dismissedAt)) / 86_400_000;
  return !Number.isFinite(days) || days >= REASK_AFTER_DAYS;
}

/** Which install path this device supports right now, if the player should be asked. */
export function installOffer(gamesPlayed: number): InstallKind | null {
  try {
    if (isStandalone()) return null;
    if (!shouldOfferInstall(gamesPlayed, localStorage.getItem(DISMISSED_KEY), new Date())) return null;
    if (deferred) return 'native';
    return isIosSafari() ? 'ios' : null;
  } catch {
    return null;
  }
}

export async function promptInstall(): Promise<boolean> {
  const event = deferred;
  if (!event) return false;
  deferred = null;
  await event.prompt();
  const { outcome } = await event.userChoice;
  if (outcome === 'dismissed') dismissInstall();
  return outcome === 'accepted';
}

export function dismissInstall(): void {
  try {
    localStorage.setItem(DISMISSED_KEY, new Date().toISOString());
  } catch {
    // Storage blocked: the offer may simply come back next time.
  }
}
