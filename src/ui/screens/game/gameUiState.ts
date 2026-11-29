import type { StreamKind } from '../../../data/types';
import type { HudSnapshot } from '../../../game/engine';
import type { Resolution } from '../../../game/session';

/** Transient UI state of the game screen, kept in one pure reducer so it is easy to reason about and test. */

export interface Toast {
  id: number;
  text: string;
  good: boolean;
}

/** After a wrong sort: highlight the correct bin (green) and the chosen one (red). */
export interface Flash {
  id: number;
  correct: StreamKind;
  wrong: StreamKind | null;
}

export interface GameUiState {
  hud: HudSnapshot | null;
  countdown: number | null;
  toast: Toast | null;
  flash: Flash | null;
  review: Resolution | null;
  paused: boolean;
  hover: StreamKind | null;
  /** Bin kinds in on-screen order. */
  order: StreamKind[];
  /** Id of the "bins swapped" notice, null when hidden. */
  shuffleId: number | null;
}

export type Expirable = 'toast' | 'flash' | 'shuffle';

export type GameUiAction =
  | { type: 'hud'; hud: HudSnapshot }
  | { type: 'countdown'; value: number | null }
  | { type: 'toast'; toast: Toast }
  | { type: 'flash'; flash: Flash }
  | { type: 'review'; review: Resolution | null }
  | { type: 'paused'; paused: boolean }
  | { type: 'hover'; kind: StreamKind | null }
  | { type: 'shuffle'; order: StreamKind[]; id: number }
  /** Clear a transient element, but only if it is still the one that scheduled the timeout. */
  | { type: 'expire'; key: Expirable; id: number };

export function initialUiState(order: StreamKind[]): GameUiState {
  return { hud: null, countdown: 3, toast: null, flash: null, review: null, paused: false, hover: null, order, shuffleId: null };
}

export function gameUiReducer(state: GameUiState, action: GameUiAction): GameUiState {
  switch (action.type) {
    case 'hud': return { ...state, hud: action.hud };
    case 'countdown': return { ...state, countdown: action.value };
    case 'toast': return { ...state, toast: action.toast };
    case 'flash': return { ...state, flash: action.flash };
    case 'review': return { ...state, review: action.review };
    case 'paused': return { ...state, paused: action.paused };
    case 'hover': return state.hover === action.kind ? state : { ...state, hover: action.kind };
    case 'shuffle': return { ...state, order: action.order, shuffleId: action.id };
    case 'expire':
      if (action.key === 'toast' && state.toast?.id === action.id) return { ...state, toast: null };
      if (action.key === 'flash' && state.flash?.id === action.id) return { ...state, flash: null };
      if (action.key === 'shuffle' && state.shuffleId === action.id) return { ...state, shuffleId: null };
      return state;
  }
}

/** Visual state of one bin tile. Reveal wins over wrong, wrong over drag-hover. */
export function binState(state: Pick<GameUiState, 'flash' | 'hover'>, kind: StreamKind): 'reveal' | 'wrong' | 'hover' | null {
  if (state.flash?.correct === kind) return 'reveal';
  if (state.flash?.wrong === kind) return 'wrong';
  if (state.hover === kind) return 'hover';
  return null;
}

/** A new order that always differs from the current one. */
export function nextBinOrder(current: readonly StreamKind[], shuffle: (list: readonly StreamKind[]) => StreamKind[]): StreamKind[] {
  const next = shuffle(current);
  if (current.length > 1 && next.every((kind, i) => kind === current[i])) return [...current.slice(1), current[0] as StreamKind];
  return next;
}

let nextId = 1;
export const uid = () => nextId++;
