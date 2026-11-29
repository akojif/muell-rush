import type { CityId } from '../../data/types';
import { SKYLINES } from '../../data/skylines';
import { GROUND_Y, QUICK_ZONE_Y } from '../session';
import type { BoardMetrics } from './types';

/** Static board background (sky, stars, quick-zone line, city skyline, ground), rendered once per resize. */
export function renderBackdrop(board: BoardMetrics, dpr: number, city: CityId, accent: string): HTMLCanvasElement {
  const { width: w, height: h, itemSize } = board;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const g = canvas.getContext('2d') as CanvasRenderingContext2D;
  g.scale(dpr, dpr);

  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#173252');
  sky.addColorStop(1, '#0b182b');
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);

  drawStars(g, w, h);

  // Quick-zone hint: sorting above this line earns a bonus point.
  g.strokeStyle = 'rgba(200, 243, 106, .10)';
  g.setLineDash([4, 8]);
  g.beginPath();
  g.moveTo(0, h * QUICK_ZONE_Y);
  g.lineTo(w, h * QUICK_ZONE_Y);
  g.stroke();
  g.setLineDash([]);

  const groundY = h * GROUND_Y + itemSize * 0.35;
  drawSkyline(g, city, w, h, groundY);

  g.fillStyle = 'rgba(8, 18, 33, .7)';
  g.fillRect(0, groundY, w, h - groundY);
  g.globalAlpha = 0.9;
  g.fillStyle = accent;
  g.fillRect(0, groundY, w, 2);
  g.globalAlpha = 1;
  return canvas;
}

function drawStars(g: CanvasRenderingContext2D, w: number, h: number): void {
  // Deterministic LCG so the sky doesn't flicker between resizes.
  let seed = 7;
  const rand = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  g.fillStyle = '#fff';
  const count = Math.round((w * h) / 9000);
  for (let i = 0; i < count; i++) {
    g.globalAlpha = 0.05 + rand() * 0.15;
    g.fillRect(rand() * w, rand() * h * 0.6, 1.2, 1.2);
  }
  g.globalAlpha = 1;
}

function drawSkyline(g: CanvasRenderingContext2D, city: CityId, w: number, h: number, groundY: number): void {
  const skyline = SKYLINES[city];
  const scale = Math.min(w / 400, (h * 0.32) / 100);
  const skylineWidth = 400 * scale;
  const tint = 'rgba(120, 160, 205, .13)';
  g.save();
  g.translate((w - skylineWidth) / 2, groundY - 100 * scale);
  g.scale(scale, scale);
  g.fillStyle = tint;
  g.fill(new Path2D(skyline.fill));
  g.strokeStyle = 'rgba(120, 160, 205, .18)';
  g.lineWidth = 2.2;
  g.lineCap = 'round';
  g.stroke(new Path2D(skyline.stroke));
  g.restore();
  // Extend the ground line when the skyline is narrower than the board.
  if (skylineWidth < w) {
    const side = (w - skylineWidth) / 2;
    g.fillStyle = tint;
    g.fillRect(0, groundY - 6 * scale, side, 6 * scale);
    g.fillRect(w - side, groundY - 6 * scale, side, 6 * scale);
  }
}
