import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import type { City, GameMode, Lang } from '../data/types';
import type { Player, SaveOutcome } from '../storage';
import type { RoundResult } from '../game/session';
import type { Strings } from './i18n';

export type Screen =
  | { name: 'landing' }
  | { name: 'onboard-city' }
  | { name: 'onboard-profile' }
  | { name: 'new-player' }
  | { name: 'menu' }
  | { name: 'game'; mode: GameMode; run: number }
  | { name: 'results'; result: RoundResult; outcome: SaveOutcome }
  | { name: 'az' }
  | { name: 'leaderboard' }
  | { name: 'profile' }
  | { name: 'settings' }
  | { name: 'players' }
  | { name: 'city' };

export interface AppContextValue {
  player: Player;
  city: City;
  lang: Lang;
  t: Strings;
  go(screen: Screen): void;
  /** Re-read the player from storage after a mutation. */
  refresh(): void;
  reducedMotion: boolean;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp() outside of a signed-in screen');
  return value;
}
