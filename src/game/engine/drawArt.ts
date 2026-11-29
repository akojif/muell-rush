import { ART_VIEWBOX, type ArtShape } from '../../data/itemArt';

/** Draws a hand-drawn icon (64×64 grid) into a size×size box. */
export function drawArt(g: CanvasRenderingContext2D, art: readonly ArtShape[], x: number, y: number, size: number): void {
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
