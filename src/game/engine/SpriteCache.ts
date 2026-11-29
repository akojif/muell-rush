import type { ItemId } from '../../data/types';
import { ART_VIEWBOX, type ArtShape } from '../../data/itemArt';
import { EMOJI_FONT, FONT, type EngineTheme } from './types';

export interface Sprite {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  /** Distance from the sprite's top edge to the emoji centre. */
  originY: number;
}

/**
 * Pre-renders each item (glowing emoji + label pill) once per size/DPR.
 * Drawing emoji text with a shadow every frame is the most expensive thing a
 * phone can do in canvas; blitting a bitmap is cheap.
 */
export class SpriteCache {
  private sprites = new Map<ItemId, Sprite>();
  private dpr = 1;
  private size = 56;
  private readonly measure = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D;

  constructor(private readonly theme: EngineTheme) {}

  configure(dpr: number, itemSize: number): void {
    if (dpr === this.dpr && itemSize === this.size) return;
    this.dpr = dpr;
    this.size = itemSize;
    this.sprites.clear();
  }

  get(id: ItemId): Sprite {
    let sprite = this.sprites.get(id);
    if (!sprite) {
      sprite = this.render(id);
      this.sprites.set(id, sprite);
    }
    return sprite;
  }

  private render(id: ItemId): Sprite {
    const { size, dpr } = this;
    const label = this.theme.itemLabel(id);
    const fontSize = Math.max(11, Math.round(size * 0.24));
    this.measure.font = `600 ${fontSize}px ${FONT}`;
    const labelWidth = Math.ceil(this.measure.measureText(label).width) + fontSize * 1.6;
    const pad = Math.round(size * 0.35); // room for the glow
    const pillHeight = Math.round(fontSize * 2);
    const gap = Math.round(size * 0.12);
    const width = Math.max(size + pad * 2, labelWidth + 8);
    const height = pad + size + gap + pillHeight + 6;

    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(width * dpr);
    canvas.height = Math.ceil(height * dpr);
    const g = canvas.getContext('2d') as CanvasRenderingContext2D;
    g.scale(dpr, dpr);
    const cx = width / 2;
    const cy = pad + size / 2;

    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.shadowColor = 'rgba(220, 234, 255, .55)';
    g.shadowBlur = size * 0.32;
    const art = this.theme.itemArt(id);
    if (art) {
      // Emoji glyphs fill their box edge to edge; the 64-grid art has margins, so draw it a little larger.
      const artSize = size * 1.2;
      drawArt(g, art, cx - artSize / 2, cy - artSize / 2, artSize);
    }
    else {
      g.font = `${size}px ${EMOJI_FONT}`;
      g.fillText(this.theme.itemEmoji(id), cx, cy + size * 0.04);
    }
    g.shadowBlur = 0;

    const pillY = pad + size + gap;
    g.fillStyle = 'rgba(6, 16, 31, .86)';
    g.beginPath();
    g.roundRect(cx - labelWidth / 2, pillY, labelWidth, pillHeight, pillHeight / 2);
    g.fill();
    g.fillStyle = '#f4f7ff';
    g.font = `600 ${fontSize}px ${FONT}`;
    g.fillText(label, cx, pillY + pillHeight / 2 + 0.5);

    return { canvas, width, height, originY: cy };
  }
}

/** Draws a hand-drawn icon (64×64 grid) into a size×size box. */
function drawArt(g: CanvasRenderingContext2D, art: readonly ArtShape[], x: number, y: number, size: number): void {
  g.save();
  g.translate(x, y);
  g.scale(size / ART_VIEWBOX, size / ART_VIEWBOX);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  for (const shape of art) {
    const path = new Path2D(shape.d);
    g.globalAlpha = shape.opacity ?? 1;
    if (shape.fill) {
      g.fillStyle = shape.fill;
      g.fill(path);
    }
    if (shape.stroke) {
      // The glow belongs to the silhouette only, not to every outline.
      g.shadowBlur = 0;
      g.strokeStyle = shape.stroke;
      g.lineWidth = shape.sw ?? 2;
      g.stroke(path);
    }
  }
  g.restore();
}
