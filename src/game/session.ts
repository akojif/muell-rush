import type { CityId, GameMode, ItemId, PowerUpKind, StreamKind } from '../data/types';
import { type Rng, seededRandom, shuffle } from './random';

/**
 * Pure, DOM-free round logic. Positions are normalised to the board:
 * x and y run from 0 to 1, so the round plays the same on a phone in portrait
 * and on a wide desktop screen.
 */

export const ROUND_SECONDS = 60;
export const MAX_LIVES = 3;
export const BASE_FALL_SPEED = 0.18; // board heights per second (~5 s from top to ground)
export const GROUND_Y = 0.92;
export const QUICK_ZONE_Y = 1 / 3;
export const SPEED_STEP_SECONDS = 15;
export const SPEED_STEP = 0.2;
export const DOUBLE_DROP_FROM = 30;
export const DOUBLE_DROP_CHANCE = 0.32;
export const COMBO_TARGET = 5;
export const CLEAN_STREAK_SECONDS = 5;
export const SLOW_SECONDS = 4;
export const HELPER_DELAY = 0.5;
export const SHUFFLE_EVERY = 14;

export interface PoolEntry {
  id: ItemId;
  bin: StreamKind;
  alsoOk?: readonly StreamKind[];
}

export interface FallingItem extends PoolEntry {
  key: number;
  x: number;
  y: number;
  rot: number;
  dragging: boolean;
  helperAt: number | null;
}

export interface FallingPowerUp {
  kind: PowerUpKind;
  x: number;
  y: number;
}

export interface Resolution {
  correct: boolean;
  item: FallingItem;
  chosen: StreamKind | null; // null = hit the ground
  points: number;
  quick: boolean;
  helper: boolean;
}

export interface Mistake {
  id: ItemId;
  bin: StreamKind;
  chosen: StreamKind | null;
}

export type Phase = 'ready' | 'play' | 'review' | 'finished';

export interface RoundState {
  mode: GameMode;
  city: CityId;
  date: string;
  phase: Phase;
  score: number;
  lives: number;
  roundTime: number;
  timeLeft: number;
  speed: number;
  streak: number;
  longestStreak: number;
  combo: number;
  cleanStreakLeft: number;
  slowLeft: number;
  helperReady: boolean;
  correct: number;
  attempts: number;
  mistakes: Mistake[];
  correctItems: ItemId[];
  /** Right/wrong per sorted item, in order (for the daily share grid). */
  outcomes: boolean[];
  items: FallingItem[];
  powerUp: FallingPowerUp | null;
  review: Resolution | null;
  nextKey: number;
}

export interface RoundResult {
  mode: GameMode;
  city: CityId;
  date: string;
  won: boolean;
  score: number;
  correct: number;
  attempts: number;
  accuracy: number;
  longestStreak: number;
  mistakes: Mistake[];
  correctItems: ItemId[];
  /** Right/wrong per sorted item, in order. */
  outcomes: boolean[];
}

export interface SessionOptions {
  mode: GameMode;
  city: CityId;
  pool: readonly PoolEntry[];
  date: string;
  /** Override randomness (tests). Daily rounds are seeded from city + date otherwise. */
  random?: Rng;
}

const POWER_UP_KINDS: readonly PowerUpKind[] = ['slow', 'life', 'helper'];

export class GameSession {
  readonly state: RoundState;
  private readonly rng: Rng;
  private readonly itemRng: Rng;
  private readonly pool: readonly PoolEntry[];
  private bag: PoolEntry[] = [];
  private powerUpAt: number;
  private nextShuffleAt = SHUFFLE_EVERY;
  private resolutions: Resolution[] = [];

  constructor({ mode, city, pool, date, random }: SessionOptions) {
    if (pool.length === 0) throw new Error('Cannot start a round without items');
    this.pool = pool;
    const daily = mode === 'daily';
    this.rng = random ?? (daily ? seededRandom(`${city}:${date}:effects`) : Math.random);
    this.itemRng = random ?? (daily ? seededRandom(`${city}:${date}:items`) : Math.random);
    this.state = {
      mode, city, date, phase: 'ready', score: 0,
      lives: mode === 'practice' ? Infinity : MAX_LIVES,
      roundTime: 0, timeLeft: mode === 'practice' ? Infinity : ROUND_SECONDS, speed: 1,
      streak: 0, longestStreak: 0, combo: 0, cleanStreakLeft: 0, slowLeft: 0, helperReady: false,
      correct: 0, attempts: 0, mistakes: [], correctItems: [], outcomes: [], items: [], powerUp: null, review: null, nextKey: 1,
    };
    this.powerUpAt = 8 + this.rng() * 8;
  }

  get timed(): boolean {
    return this.state.mode !== 'practice';
  }

  start(): void {
    if (this.state.phase !== 'ready') return;
    this.state.phase = 'play';
    this.spawn();
  }

  /** Resolutions produced since the last call (sorts, ground hits, helper sorts). */
  drainResolutions(): Resolution[] {
    const out = this.resolutions;
    this.resolutions = [];
    return out;
  }

  /** True once per bin shuffle (timed modes only). */
  consumeShuffle(): boolean {
    if (!this.timed || this.state.roundTime < this.nextShuffleAt) return false;
    this.nextShuffleAt += SHUFFLE_EVERY;
    return true;
  }

  private draw(): PoolEntry {
    // A shuffled bag avoids the same item showing up three times in a row.
    if (this.bag.length === 0) this.bag = shuffle(this.pool, this.itemRng);
    return this.bag.pop() as PoolEntry;
  }

  private makeItem(): FallingItem {
    const s = this.state;
    const entry = this.draw();
    return {
      ...entry, key: s.nextKey++, x: 0.12 + this.rng() * 0.76, y: -0.06,
      rot: (this.rng() - 0.5) * 0.2, dragging: false,
      helperAt: s.helperReady ? s.roundTime + HELPER_DELAY : null,
    };
  }

  private spawn(): void {
    const s = this.state;
    const first = this.makeItem();
    s.items.push(first);
    s.helperReady = false;
    if (this.timed && s.roundTime >= DOUBLE_DROP_FROM && this.rng() < DOUBLE_DROP_CHANCE) {
      const second = this.makeItem();
      second.y -= 0.08 + this.rng() * 0.08;
      second.x = first.x < 0.5 ? Math.min(0.88, first.x + 0.3) : Math.max(0.12, first.x - 0.3);
      s.items.push(second);
    }
  }

  private resolve(item: FallingItem, chosen: StreamKind | null, helper = false): Resolution | null {
    const s = this.state;
    if (s.phase !== 'play') return null;
    if (!s.items.some((candidate) => candidate.key === item.key)) return null;
    s.items = s.items.filter((candidate) => candidate.key !== item.key);
    s.attempts++;
    const correct = helper || chosen === item.bin || (chosen != null && (item.alsoOk?.includes(chosen) ?? false));
    s.outcomes.push(correct);
    let resolution: Resolution;
    if (correct) {
      s.correct++;
      s.correctItems.push(item.id);
      s.streak++;
      s.longestStreak = Math.max(s.longestStreak, s.streak);
      s.combo++;
      if (s.combo >= COMBO_TARGET) {
        s.combo = 0;
        s.cleanStreakLeft = CLEAN_STREAK_SECONDS;
      }
      const quick = item.y <= QUICK_ZONE_Y;
      const base = s.streak % 5 === 0 ? 2 : 1;
      const points = base * (s.cleanStreakLeft > 0 ? 2 : 1) + (quick ? 1 : 0);
      s.score += points;
      resolution = { correct, item, chosen: helper ? item.bin : chosen, points, quick, helper };
    } else {
      s.mistakes.push({ id: item.id, bin: item.bin, chosen });
      s.streak = 0;
      s.combo = 0;
      if (this.timed) s.lives--;
      resolution = { correct, item, chosen, points: 0, quick: false, helper: false };
    }
    this.resolutions.push(resolution);
    if (s.mode === 'practice') {
      s.review = resolution;
      s.phase = 'review';
    } else if (s.lives <= 0) {
      this.finish();
    }
    return resolution;
  }

  /** Sort an item (or the lowest one) into a bin. */
  sort(bin: StreamKind, key?: number): Resolution | null {
    const items = this.state.items;
    const item = key == null
      ? items.reduce<FallingItem | undefined>((low, it) => (!low || it.y > low.y ? it : low), undefined)
      : items.find((candidate) => candidate.key === key);
    return item ? this.resolve(item, bin) : null;
  }

  catchPowerUp(): PowerUpKind | null {
    const s = this.state;
    if (!s.powerUp || s.phase !== 'play') return null;
    const { kind } = s.powerUp;
    s.powerUp = null;
    if (kind === 'slow') s.slowLeft = SLOW_SECONDS;
    if (kind === 'life') s.lives = Math.min(MAX_LIVES, s.lives + 1);
    if (kind === 'helper') s.helperReady = true;
    return kind;
  }

  /** Practice: dismiss the explanation and drop the next item. */
  next(): boolean {
    const s = this.state;
    if (s.phase !== 'review') return false;
    s.review = null;
    s.phase = 'play';
    this.spawn();
    return true;
  }

  tick(dt: number): void {
    const s = this.state;
    if (s.phase !== 'play') return;
    s.roundTime += dt;
    if (this.timed) s.timeLeft = Math.max(0, ROUND_SECONDS - s.roundTime);
    s.speed = this.timed ? 1 + Math.floor(s.roundTime / SPEED_STEP_SECONDS) * SPEED_STEP : 1;
    s.cleanStreakLeft = Math.max(0, s.cleanStreakLeft - dt);
    s.slowLeft = Math.max(0, s.slowLeft - dt);
    if (s.items.length === 0) this.spawn();

    const fall = BASE_FALL_SPEED * s.speed * (s.slowLeft > 0 ? 0.5 : 1) * dt;
    for (const item of [...s.items]) {
      if (item.dragging) continue;
      item.y += fall;
      if (item.helperAt != null && s.roundTime >= item.helperAt) {
        item.helperAt = null;
        this.resolve(item, item.bin, true);
      } else if (item.y > GROUND_Y) {
        this.resolve(item, null);
      }
      if (s.phase !== 'play') return;
    }

    if (s.powerUp) {
      s.powerUp.y += fall;
      if (s.powerUp.y > GROUND_Y) s.powerUp = null;
    } else if (this.timed && s.roundTime >= this.powerUpAt) {
      const kind = POWER_UP_KINDS[Math.floor(this.rng() * POWER_UP_KINDS.length)] ?? 'slow';
      s.powerUp = { kind, x: 0.12 + this.rng() * 0.76, y: -0.06 };
      this.powerUpAt = s.roundTime + 12 + this.rng() * 12;
    }
    if (this.timed && s.timeLeft <= 0) this.finish();
  }

  finish(): void {
    this.state.phase = 'finished';
  }

  result(): RoundResult {
    const s = this.state;
    return {
      mode: s.mode, city: s.city, date: s.date,
      won: s.mode === 'practice' || (s.timeLeft <= 0 && s.lives > 0),
      score: s.score, correct: s.correct, attempts: s.attempts,
      accuracy: s.attempts ? Math.round((s.correct / s.attempts) * 100) : 0,
      longestStreak: s.longestStreak, mistakes: [...s.mistakes], correctItems: [...s.correctItems],
      outcomes: [...s.outcomes],
    };
  }
}
