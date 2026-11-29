import type { StreamKind } from '../../data/types';
import type { GameSession } from '../session';
import { hudEquals, snapshotHud } from './hud';
import { PointerInput } from './PointerInput';
import { Renderer } from './Renderer';
import type { DropTargets, EngineEvents, EngineTheme, HudSnapshot } from './types';

export interface EngineOptions {
  canvas: HTMLCanvasElement;
  session: GameSession;
  theme: EngineTheme;
  targets: DropTargets;
  events: EngineEvents;
  countdownSeconds?: number;
}

const MAX_FRAME_DT = 0.05; // clamp long frames so a hiccup never teleports items

/**
 * Runs one round: the frame loop, countdown, pause/resume and lifecycle.
 * Rendering, input and rules live in Renderer, PointerInput and GameSession.
 */
export class GameEngine {
  private readonly session: GameSession;
  private readonly events: EngineEvents;
  private readonly theme: EngineTheme;
  private readonly renderer: Renderer;
  private readonly input: PointerInput;
  private readonly resizeObserver: ResizeObserver;
  private frame = 0;
  private last = 0;
  private countdown: number;
  private shownCount: number | null = null;
  private hud: HudSnapshot | null = null;
  private paused = false;
  /** False until start(); a round waiting behind the tutorial can't be paused or resumed. */
  private started = false;
  private finished = false;
  private disposed = false;

  constructor({ canvas, session, theme, targets, events, countdownSeconds = 3 }: EngineOptions) {
    this.session = session;
    this.events = events;
    this.theme = theme;
    this.countdown = countdownSeconds;
    this.renderer = new Renderer(canvas, theme);
    this.input = new PointerInput(canvas, {
      session,
      board: this.renderer.board,
      targets,
      canInteract: () => !this.paused && this.countdown <= 0,
      onCatchPowerUp: () => this.catchPowerUp(),
      onDrop: (key, kind) => {
        this.session.sort(kind, key);
        this.flush();
      },
      onHover: (kind) => events.onHover(kind),
    });
    this.resizeObserver = new ResizeObserver(() => {
      if (this.renderer.resize()) this.redraw();
    });
    this.resizeObserver.observe(canvas);
    this.renderer.resize();
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  // ── Public API ────────────────────────────────────────────────────────────

  start(): void {
    if (this.started) return;
    this.started = true;
    this.last = performance.now();
    this.emitHud(true);
    this.frame = requestAnimationFrame(this.loop);
  }

  get isPaused(): boolean {
    return this.paused;
  }

  pause(): void {
    if (!this.started || this.finished || this.paused) return;
    this.paused = true;
    this.input.cancel();
    cancelAnimationFrame(this.frame);
    this.redraw();
    this.events.onPauseChange(true);
  }

  resume(): void {
    if (this.finished || this.disposed || !this.paused) return;
    this.paused = false;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.loop);
    this.events.onPauseChange(false);
  }

  /** Sort the lowest item (bin tap or keyboard). */
  sort(kind: StreamKind): void {
    if (this.paused || this.countdown > 0) return;
    this.session.sort(kind);
    this.flush();
  }

  catchPowerUp(): void {
    const kind = this.session.catchPowerUp();
    if (kind) this.events.onPowerUp(kind);
    this.emitHud();
  }

  /** Practice: continue after the explanation. */
  next(): void {
    this.session.next();
  }

  /** Finish early (practice "done"). */
  end(): void {
    this.session.finish();
    this.complete();
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect();
    this.input.dispose();
    document.removeEventListener('visibilitychange', this.onVisibility);
  }

  // ── Loop ──────────────────────────────────────────────────────────────────

  private readonly loop = (now: number): void => {
    if (this.disposed || this.paused) return;
    const dt = Math.min(MAX_FRAME_DT, Math.max(0, (now - this.last) / 1000));
    this.last = now;

    if (this.countdown > 0) {
      this.tickCountdown(dt);
    } else {
      this.session.tick(dt);
      if (this.session.consumeShuffle()) this.events.onShuffle();
      this.flush();
      if (this.finished) return;
    }
    this.emitHud();
    this.renderer.draw(this.session.state, dt, now);
    this.frame = requestAnimationFrame(this.loop);
  };

  private tickCountdown(dt: number): void {
    this.countdown -= dt;
    const shown = this.countdown > 0 ? Math.ceil(this.countdown) : null;
    if (shown !== this.shownCount) {
      this.shownCount = shown;
      this.events.onCountdown(shown);
    }
    if (this.countdown <= 0) this.session.start();
  }

  /** Forward every resolution produced since the last flush, then check for game over. */
  private flush(): void {
    for (const resolution of this.session.drainResolutions()) {
      if (resolution.correct) this.renderer.burst(resolution.item, this.theme.binColor(resolution.item.bin));
      if (this.input.isDragging(resolution.item.key)) this.input.cancel();
      this.events.onResolution(resolution);
    }
    this.emitHud();
    if (this.session.state.phase === 'finished') this.complete();
  }

  private complete(): void {
    if (this.finished) return;
    this.finished = true;
    cancelAnimationFrame(this.frame);
    this.events.onFinish(this.session.result());
  }

  private emitHud(force = false): void {
    const next = snapshotHud(this.session.state);
    if (!force && hudEquals(this.hud, next)) return;
    this.hud = next;
    this.events.onHud(next);
  }

  private redraw(): void {
    this.renderer.draw(this.session.state, 0, performance.now());
  }

  private readonly onVisibility = (): void => {
    if (document.hidden) this.pause();
  };
}
