import type { StreamKind } from '../../data/types';
import { GROUND_Y, type GameSession } from '../session';
import { clamp, findItemAt, flickTarget, isFlick, isPowerUpHit, smoothVelocity, type Velocity } from './geometry';
import type { BoardMetrics, DropTargets } from './types';

interface Drag extends Velocity {
  key: number;
  offsetX: number;
  offsetY: number;
  lastX: number;
  lastY: number;
  lastAt: number;
}

export interface PointerInputDeps {
  session: GameSession;
  board: BoardMetrics;
  targets: DropTargets;
  /** False while paused or counting down. */
  canInteract(): boolean;
  onCatchPowerUp(): void;
  onDrop(key: number, kind: StreamKind): void;
  onHover(kind: StreamKind | null): void;
}

/** Turns pointer events on the canvas into catches, drags, drops and flicks. */
export class PointerInput {
  private drag: Drag | null = null;
  private hover: StreamKind | null = null;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly deps: PointerInputDeps) {
    canvas.addEventListener('pointerdown', this.onDown);
    canvas.addEventListener('pointermove', this.onMove);
    canvas.addEventListener('pointerup', this.onUp);
    canvas.addEventListener('pointercancel', this.cancel);
  }

  dispose(): void {
    this.canvas.removeEventListener('pointerdown', this.onDown);
    this.canvas.removeEventListener('pointermove', this.onMove);
    this.canvas.removeEventListener('pointerup', this.onUp);
    this.canvas.removeEventListener('pointercancel', this.cancel);
  }

  /** Drop whatever is being dragged (pause, resolved item, pointer cancel). */
  readonly cancel = (): void => {
    const drag = this.drag;
    if (!drag) return;
    const item = this.item(drag.key);
    if (item) item.dragging = false;
    this.drag = null;
    this.setHover(null);
  };

  isDragging(key: number): boolean {
    return this.drag?.key === key;
  }

  private item(key: number) {
    return this.deps.session.state.items.find((it) => it.key === key);
  }

  private local(event: PointerEvent) {
    const rect = this.canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  private readonly onDown = (event: PointerEvent): void => {
    const { session, board } = this.deps;
    if (!this.deps.canInteract() || session.state.phase !== 'play') return;
    const p = this.local(event);
    if (isPowerUpHit(session.state.powerUp, p, board)) {
      event.preventDefault();
      this.deps.onCatchPowerUp();
      return;
    }
    const hit = findItemAt(session.state.items, p, board);
    if (!hit) return;
    event.preventDefault();
    this.canvas.setPointerCapture(event.pointerId);
    hit.dragging = true;
    this.drag = {
      key: hit.key, offsetX: p.x - hit.x * board.width, offsetY: p.y - hit.y * board.height,
      lastX: event.clientX, lastY: event.clientY, lastAt: performance.now(), vx: 0, vy: 0,
    };
  };

  private readonly onMove = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag) return;
    const item = this.item(drag.key);
    if (!item) return this.cancel();
    const now = performance.now();
    Object.assign(drag, smoothVelocity(drag, event.clientX - drag.lastX, event.clientY - drag.lastY, now - drag.lastAt));
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    drag.lastAt = now;
    const { board } = this.deps;
    const p = this.local(event);
    item.x = clamp((p.x - drag.offsetX) / board.width, 0.03, 0.97);
    item.y = clamp((p.y - drag.offsetY) / board.height, -0.05, GROUND_Y - 0.01);
    this.setHover(this.deps.targets.binAt(event.clientX, event.clientY));
  };

  private readonly onUp = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag) return;
    this.drag = null;
    this.setHover(null);
    const item = this.item(drag.key);
    if (!item) return;
    item.dragging = false;
    const { targets } = this.deps;
    const target =
      targets.binAt(event.clientX, event.clientY) ??
      (isFlick(drag, performance.now() - drag.lastAt) ? flickTarget(targets.binCenters(), event.clientX, drag) : null);
    if (target) this.deps.onDrop(item.key, target);
  };

  private setHover(kind: StreamKind | null): void {
    if (kind === this.hover) return;
    this.hover = kind;
    this.deps.onHover(kind);
  }
}
