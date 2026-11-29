import type { ArtShape } from '../../data/itemArt';
import type { CityId, ItemId, PowerUpKind, StreamKind } from '../../data/types';
import type { Resolution, RoundResult } from '../session';

/** What the HUD shows. The engine only emits it when a value changes. */
export interface HudSnapshot {
  score: number;
  seconds: number;
  timeFraction: number;
  lives: number;
  combo: number;
  cleanStreak: number;
  slow: number;
  helperReady: boolean;
}

/** Events the engine reports to the UI layer. */
export interface EngineEvents {
  onResolution(resolution: Resolution): void;
  onPowerUp(kind: PowerUpKind): void;
  onShuffle(): void;
  onHud(hud: HudSnapshot): void;
  onCountdown(value: number | null): void;
  onHover(kind: StreamKind | null): void;
  onPauseChange(paused: boolean): void;
  onFinish(result: RoundResult): void;
}

/** The bins live in the DOM; the engine asks the UI where they are. */
export interface DropTargets {
  /** Bin under a viewport point, for drag-and-drop. */
  binAt(clientX: number, clientY: number): StreamKind | null;
  /** Horizontal viewport centres of the bins in on-screen order, for flicks. */
  binCenters(): { kind: StreamKind; x: number }[];
}

/** Everything the renderer needs to know about content and look. */
export interface EngineTheme {
  city: CityId;
  accent: string;
  reducedMotion: boolean;
  itemEmoji(id: ItemId): string;
  /** Hand-drawn icon, used instead of the emoji when present. */
  itemArt(id: ItemId): readonly ArtShape[] | undefined;
  itemLabel(id: ItemId): string;
  binColor(kind: StreamKind): string;
  powerUpEmoji(kind: PowerUpKind): string;
  powerUpLabel(kind: PowerUpKind): string;
  helperLabel: string;
}

/** Board size in CSS pixels plus the derived item size, shared by renderer and input. */
export interface BoardMetrics {
  width: number;
  height: number;
  itemSize: number;
}

export const FONT = '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif';
export const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", system-ui, sans-serif';
