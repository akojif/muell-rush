import type { FallingItem, FallingPowerUp, RoundState } from '../session';
import { Particles } from './Particles';
import { SpriteCache } from './SpriteCache';
import { renderBackdrop } from './backdrop';
import { EMOJI_FONT, FONT, type BoardMetrics, type EngineTheme } from './types';

const MAX_DPR = 2.5;

/** Owns the canvas: sizing, cached layers and drawing one frame of round state. */
export class Renderer {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly sprites: SpriteCache;
  private readonly particles = new Particles();
  private backdrop: HTMLCanvasElement | null = null;
  private dpr = 1;
  readonly board: BoardMetrics = { width: 0, height: 0, itemSize: 56 };

  constructor(private readonly canvas: HTMLCanvasElement, private readonly theme: EngineTheme) {
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas 2D is not available');
    this.ctx = ctx;
    this.sprites = new SpriteCache(theme);
  }

  /** Match the backing store to the element size. Returns true when the size changed. */
  resize(): boolean {
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    if (width === this.board.width && height === this.board.height && dpr === this.dpr) return false;
    this.board.width = width;
    this.board.height = height;
    this.board.itemSize = Math.round(Math.max(40, Math.min(76, Math.min(width, height) * 0.12)));
    this.dpr = dpr;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.sprites.configure(dpr, this.board.itemSize);
    this.backdrop = null;
    return true;
  }

  burst(item: FallingItem, color: string): void {
    if (this.theme.reducedMotion) return;
    this.particles.burst(item.x * this.board.width, item.y * this.board.height, color);
  }

  draw(state: RoundState, dt: number, now: number): void {
    const { ctx, board } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.backdrop ??= renderBackdrop(board, this.dpr, this.theme.city, this.theme.accent);
    ctx.drawImage(this.backdrop, 0, 0, board.width, board.height);

    const wobble = this.theme.reducedMotion ? 0 : Math.sin(now / 280) * 0.09;
    for (const item of state.items) this.drawItem(item, wobble, now);
    if (state.powerUp) this.drawPowerUp(state.powerUp, now);
    this.particles.draw(ctx, dt);
  }

  private drawItem(item: FallingItem, wobble: number, now: number): void {
    const { ctx, board } = this;
    const sprite = this.sprites.get(item.id);
    const x = item.x * board.width;
    const y = item.y * board.height;
    ctx.save();
    ctx.translate(x, y);
    if (item.dragging) {
      ctx.scale(1.12, 1.12);
      ctx.fillStyle = 'rgba(200, 243, 106, .16)';
      ctx.beginPath();
      ctx.arc(0, 0, board.itemSize * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.rotate(item.dragging ? 0 : item.rot + wobble);
    ctx.drawImage(sprite.canvas, -sprite.width / 2, -sprite.originY, sprite.width, sprite.height);
    ctx.restore();

    if (item.helperAt != null) {
      ctx.save();
      ctx.font = `700 ${Math.max(10, Math.round(board.itemSize * 0.2))}px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillStyle = this.theme.accent;
      ctx.globalAlpha = 0.6 + Math.sin(now / 90) * 0.4;
      ctx.fillText(this.theme.helperLabel, x, y - board.itemSize * 0.75);
      ctx.restore();
    }
  }

  private drawPowerUp(p: FallingPowerUp, now: number): void {
    const { ctx, board, theme } = this;
    const x = p.x * board.width;
    const y = p.y * board.height;
    const r = Math.max(22, board.itemSize * 0.48);
    const pulse = theme.reducedMotion ? 0 : Math.sin(now / 160) * 2;
    ctx.save();
    ctx.fillStyle = 'rgba(14, 30, 52, .95)';
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = theme.accent;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(x, y, r + pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${Math.round(r * 1.05)}px ${EMOJI_FONT}`;
    ctx.fillText(theme.powerUpEmoji(p.kind), x, y + 1);
    ctx.font = `700 ${Math.max(10, Math.round(r * 0.42))}px ${FONT}`;
    ctx.fillStyle = theme.accent;
    ctx.fillText(theme.powerUpLabel(p.kind).toUpperCase(), x, y + r + 14);
    ctx.restore();
  }
}
