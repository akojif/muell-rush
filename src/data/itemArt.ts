import type { ItemId } from './types';

/**
 * Hand-drawn icons for items that have no fitting emoji (there is no emoji for
 * a crown cap, foil or a nappy). Plain path data on a 64×64 grid, so the same
 * art renders as inline SVG in the UI and as Path2D on the game canvas.
 */
export interface ArtShape {
  d: string;
  fill?: string;
  stroke?: string;
  /** Stroke width in grid units. */
  sw?: number;
  opacity?: number;
}

export const ART_VIEWBOX = 64;

const INK = '#1d2533';
const LINE = 2.5;

// ── Path helpers (pure string builders) ────────────────────────────────────
const n = (v: number) => Math.round(v * 100) / 100;

const ellipse = (cx: number, cy: number, rx: number, ry = rx) =>
  `M${n(cx - rx)} ${n(cy)}a${n(rx)} ${n(ry)} 0 1 0 ${n(rx * 2)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-rx * 2)} 0Z`;

const rrect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;

const poly = (...pts: [number, number][]) => `M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`;

/** Crimped edge of a crown cap: alternating outer/inner radius. */
const crimp = (cx: number, cy: number, outer: number, inner: number, teeth: number) =>
  poly(
    ...Array.from({ length: teeth * 2 }, (_, i): [number, number] => {
      const a = (i / (teeth * 2)) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? inner : outer;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    }),
  );

/** Filled shape with the standard dark outline. */
const solid = (d: string, fill: string): ArtShape => ({ d, fill, stroke: INK, sw: LINE });
/** Fill only (highlights, labels inside an outlined shape). */
const flat = (d: string, fill: string, opacity?: number): ArtShape => ({ d, fill, opacity });
/** Line only. */
const line = (d: string, stroke = INK, sw = LINE): ArtShape => ({ d, stroke, sw });

/** Small gold "Pfand" coin badge in the bottom-right corner. */
const depositBadge: ArtShape[] = [
  solid(ellipse(50, 50, 10), '#ffd34d'),
  line('M45 51.5a5.2 5.2 0 1 0 1.6-5.4', '#8a5a00', 2.2),
  { d: poly([44.2, 43.6], [48.8, 45.4], [44.8, 48.6]), fill: '#8a5a00' },
];

// ── The icons ──────────────────────────────────────────────────────────────
export const ITEM_ART: Partial<Record<ItemId, readonly ArtShape[]>> = {
  'bottle-cap': [
    solid(crimp(32, 32, 25, 21, 21), '#c8ced8'),
    solid(ellipse(32, 32, 16), '#e63946'),
    flat(ellipse(32, 32, 10), '#ff6b75'),
    line('M23 27a11 11 0 0 1 8-7', '#ffffff', 2.5),
  ],

  'alu-foil': [
    solid('M18 30h30l8 22H26Z', '#dde3ec'),
    flat('M30 30l4 22h6l-5-22Z', '#ffffff', 0.8),
    flat('M42 30l6 22h5l-6-22Z', '#b9c3d1'),
    line('M24 37l6 2l6-2l7 2l6-2M27 45l6 2l6-2l7 2l6-2', '#a3aebd', 1.4),
    solid(rrect(8, 16, 46, 14, 7), '#c3ccd8'),
    flat(rrect(14, 18, 36, 4, 2), '#eef2f7'),
    solid(ellipse(15, 23, 4, 7), '#9aa6b6'),
    flat(ellipse(15, 23, 1.8, 3.2), '#5d6878'),
  ],

  'coffee-capsule': [
    solid(rrect(10, 16, 44, 8, 3), '#d9b44a'),
    solid('M14 24h36l-7 22q-11 8-22 0Z', '#7b2cbf'),
    flat('M19 26h6l-4 18q-2-1-3-2Z', '#a45ee5'),
    line('M17 32h30', '#5a1d91', 2),
  ],

  styrofoam: [
    solid(poly([32, 10], [56, 20], [32, 30], [8, 20]), '#ffffff'),
    solid(poly([8, 20], [32, 30], [32, 54], [8, 44]), '#e6ebf2'),
    solid(poly([56, 20], [32, 30], [32, 54], [56, 44]), '#d3dae5'),
    flat(ellipse(22, 19, 1.6) + ellipse(32, 15, 1.6) + ellipse(42, 20, 1.6) + ellipse(32, 23, 1.6), '#c3ccd9'),
    flat(ellipse(16, 34, 1.5) + ellipse(24, 42, 1.5) + ellipse(20, 30, 1.5), '#c3ccd9'),
    flat(ellipse(44, 34, 1.5) + ellipse(40, 44, 1.5) + ellipse(50, 38, 1.5), '#b4bfce'),
  ],

  'oil-bottle': [
    solid(rrect(27, 6, 10, 7, 2), '#2e9e4f'),
    solid('M26 13h12v6q8 4 8 12v21q0 6-6 6H24q-6 0-6-6V31q0-8 8-12Z', '#f4f8ff'),
    flat('M19.5 30h25v22q0 4.5-4.5 4.5H24q-4.5 0-4.5-4.5Z', '#f2c230'),
    flat(rrect(21, 36, 22, 10, 2), '#2e9e4f'),
    flat(ellipse(32, 41, 3, 3.6), '#b5e07a'),
    line('M23 22q-2 2-2 6', '#ffffff', 2),
  ],

  yoghurt: [
    solid('M12 18h40l-5 34q-1 4-5 4H22q-4 0-5-4Z', '#ffffff'),
    flat('M14.5 30h35l-1.8 12H16.3Z', '#ff7aa8'),
    flat(ellipse(32, 36, 3.4, 3), '#e63950'),
    solid(rrect(9, 13, 46, 7, 3), '#c8ced8'),
    line('M15 16.5h20', '#ffffff', 1.6),
  ],

  'cling-film': [
    flat('M18 30h30l8 22H26Z', '#bfe6ff', 0.75),
    line('M18 30h30l8 22H26Z', '#7fb9dd', 1.6),
    solid(rrect(8, 16, 46, 14, 7), '#d8f0ff'),
    solid(ellipse(15, 23, 4, 7), '#9fd3f5'),
    flat(ellipse(15, 23, 1.8, 3.2), '#5c88a8'),
    line('M22 20h26', '#ffffff', 2),
    line('M30 38l10 0M34 44l12 0', '#ffffff', 1.6),
  ],

  'crisp-bag': [
    solid('M14 12l4 3l4-3l4 3l4-3l4 3l4-3l4 3l4-3l4 3l2 4q-4 16 0 32l-2 4l-4-3l-4 3l-4-3l-4 3l-4-3l-4 3l-4-3l-4 3l-4-3l-2-4q4-16 0-32Z', '#ff8c2b'),
    flat('M16 20h32v4H16ZM16 44h32v3H16Z', '#e0561b'),
    solid(ellipse(32, 34, 9, 7), '#ffd65c'),
    line('M27 33q5-3 10 1', '#d9a320', 1.6),
    line('M19 22q-1 10 0 20', '#ffffff', 2),
  ],

  'pet-deposit': [
    solid(rrect(27, 5, 10, 6, 2), '#2b7bdc'),
    solid('M27 11h10v5q9 4 9 13v20q0 8-8 8H26q-8 0-8-8V29q0-9 9-13Z', '#d8f1ff'),
    flat(rrect(20, 31, 24, 9, 1.5), '#2b7bdc'),
    line('M23 22q-2 3-2 7M23 45v6', '#ffffff', 2),
    ...depositBadge,
  ],

  'can-deposit': [
    solid('M18 14q0-4 4-4h20q4 0 4 4v38q0 4-4 4H22q-4 0-4-4Z', '#e63946'),
    solid(rrect(19, 8, 26, 6, 3), '#c8ced8'),
    flat('M18.5 28h27v8h-27Z', '#ffffff'),
    line('M23 18v30', '#ff7b84', 2.4),
    ...depositBadge,
  ],

  'drinking-glass': [
    // Clear tumbler with a jagged, broken rim
    solid('M14 22l5-4l4 5l5-7l4 6l5-5l4 6l4-3l5 4l-4 31q-1 4-5 4H24q-4 0-5-4Z', '#cfeeff'),
    flat('M17 26l3 28q.5 3 4 3h3l-3-31Z', '#ffffff', 0.7),
    flat('M44 27l-3 30h2q3 0 3.5-3l3-28Z', '#9fd0ee', 0.8),
    // Cracks spreading from the break
    line('M27 16l2 10l-4 7l3 8M40 17l-1 9l5 6l-3 7', '#5b8db3', 1.8),
    // Shards on the ground
    solid(poly([2, 58], [9, 46], [15, 59]), '#cfeeff'),
    solid(poly([49, 59], [56, 47], [62, 52], [60, 60]), '#cfeeff'),
    solid(poly([50, 8], [58, 4], [57, 14]), '#cfeeff'),
  ],

  mug: [
    // Handle
    line('M44 26q12 0 12 10t-12 10', INK, 9),
    line('M44 26q12 0 12 10t-12 10', '#e85d75', 4.5),
    // Ceramic body, split by a crack, with a chip missing from the rim
    solid('M10 18h13l3 5l4-5h16v28q0 10-10 10H20q-10 0-10-10Z', '#e85d75'),
    flat(rrect(14, 24, 6, 22, 3), '#ff8fa3'),
    flat('M11.5 19.5h11l2.5 4h-13.5Z', '#c43d57', 0.9),
    line('M26 23l-3 8l5 6l-4 7l3 10', '#1d2533', 2.6),
    line('M26.5 23.5l-2.6 7.6l5 6l-4 7', '#ffffff', 1),
    // Broken-off chip lying beside it
    solid(poly([2, 58], [8, 50], [14, 57], [8, 61]), '#e85d75'),
  ],

  'coffee-grounds': [
    // Paper filter cone full of used grounds
    solid('M8 20h48L36 54q-4 4-8 0Z', '#f1e3c4'),
    flat('M12 20h40l-3 7q-17 5-34 0Z', '#5a3a22'),
    solid('M10 21q4-8 11-5q4-6 11-3q6-4 12 1q7-2 10 7Z', '#4a2f1b'),
    flat(ellipse(22, 17, 1.5) + ellipse(31, 14, 1.4) + ellipse(41, 16, 1.5) + ellipse(36, 19, 1.2), '#7a5235'),
    line('M20 32l9 18M32 30v22M44 32l-9 18', '#d8c49c', 1.6),
  ],

  'cat-litter': [
    // Litter tray with clumps and a paw print
    solid('M6 30h52l-5 20q-1 4-5 4H16q-4 0-5-4Z', '#3fa7d6'),
    solid(rrect(4, 26, 56, 8, 3), '#5cc0e8'),
    flat('M9 30.5h46v3H9Z', '#d9d2c3'),
    solid(ellipse(20, 26, 5, 3.4), '#bdb3a0'),
    solid(ellipse(42, 25, 6, 3.8), '#bdb3a0'),
    flat(ellipse(32, 44, 4, 3.4) + ellipse(26, 38.5, 1.8) + ellipse(30.5, 36.5, 1.8) + ellipse(35.5, 36.5, 1.8) + ellipse(40, 38.5, 1.8), '#ffffff', 0.9),
  ],

  'cooking-oil': [
    // Jar of dark used frying oil
    solid(rrect(18, 8, 28, 8, 3), '#d9b44a'),
    solid('M16 18q0-2 2-2h28q2 0 2 2v32q0 6-6 6H22q-6 0-6-6Z', '#e9f5ff'),
    flat('M17.5 30h29v20q0 4.5-4.5 4.5H22q-4.5 0-4.5-4.5Z', '#8a5a14'),
    flat('M17.5 30h29v4h-29Z', '#b07a24'),
    solid('M32 36q6 7 0 11q-6-4 0-11Z', '#f2c230'),
    line('M21 20v8', '#ffffff', 2.2),
  ],

  // ── Christmas edition ────────────────────────────────────────────────────
  'wrapping-paper': [
    solid('M18 30h30l8 22H26Z', '#d62839'),
    flat('M24 30h5l8 22h-5ZM36 30h5l8 22h-5Z', '#ffd166'),
    solid(rrect(8, 16, 46, 14, 7), '#e63946'),
    flat(ellipse(24, 20, 1.6) + ellipse(34, 25, 1.6) + ellipse(44, 20, 1.6) + ellipse(28, 26, 1.2) + ellipse(40, 26, 1.2), '#ffd166'),
    solid(ellipse(15, 23, 4, 7), '#b81d2e'),
    flat(ellipse(15, 23, 1.8, 3.2), '#5a0f17'),
  ],

  'glass-bauble': [
    // Red bauble with a chunk broken out, plus shards
    solid('M30 21a16 16 0 1 0 14 8l-6 3l2-7l-5 1Z', '#e63946'),
    flat(ellipse(23, 31, 3.5, 5), '#ff8a94', 0.9),
    solid(rrect(26, 14, 8, 6, 2), '#d9b44a'),
    { d: ellipse(30, 10, 3.2), stroke: INK, sw: 2 },
    line('M38 32l-6 6l3 6', '#7a1420', 1.8),
    solid(poly([48, 44], [56, 40], [55, 49]), '#e63946'),
    solid(poly([44, 55], [50, 51], [52, 58]), '#ff8a94'),
  ],

  'candle-wax': [
    // Melted candle stub in a puddle of wax
    solid(ellipse(32, 50, 22, 7), '#f4e3b5'),
    solid('M21 28q0-2 2-2h18q2 0 2 2v20q-11 4-22 0Z', '#fff6dc'),
    flat('M21 30q4 3 4 9q0 3 2 3t2-5q0-4 4-4q3 0 3 6q0 3 2 3t2-6v-6Z', '#f4e3b5'),
    line('M32 26v-7', INK, 2.2),
  ],

  'fairy-lights': [
    line('M4 16q14 18 28 0t28 0', '#2f6b3a', 2.6),
    solid(rrect(9, 19, 6, 5, 1.5), '#5b6b80'),
    solid('M12 24q5 6 0 12q-5-6 0-12Z', '#ffd166'),
    solid(rrect(24, 22, 6, 5, 1.5), '#5b6b80'),
    solid('M27 27q5 6 0 12q-5-6 0-12Z', '#ff5d73'),
    solid(rrect(37, 20, 6, 5, 1.5), '#5b6b80'),
    solid('M40 25q5 6 0 12q-5-6 0-12Z', '#4cc9f0'),
    solid(rrect(50, 18, 6, 5, 1.5), '#5b6b80'),
    solid('M53 23q5 6 0 12q-5-6 0-12Z', '#80ed99'),
    line('M8 48q8 6 14 0', '#2f6b3a', 2.6),
    solid(rrect(20, 44, 12, 9, 2), '#e9eef5'),
    line('M32 46.5h4M32 50.5h4', INK, 2),
  ],

  'cookie-tin': [
    // Round metal tin with a festive lid
    solid('M10 28h44v20q0 8-22 8T10 48Z', '#2b6cb0'),
    flat('M10 38h44v4H10Z', '#ffd166'),
    solid(ellipse(32, 26, 23, 8), '#3b82c4'),
    solid(ellipse(32, 24, 22, 7), '#4f9be0'),
    flat('M32 19l1.6 3.2l3.6.5l-2.6 2.5l.6 3.6l-3.2-1.7l-3.2 1.7l.6-3.6l-2.6-2.5l3.6-.5Z', '#ffd166'),
    line('M15 44v6', '#9cc7f0', 2),
  ],

  'beer-bottle': [
    solid(rrect(27, 4, 10, 5, 2), '#ffcc33'),
    solid('M28 9h8v12q8 4 8 12v20q0 5-5 5H25q-5 0-5-5V33q0-8 8-12Z', '#2f8f3a'),
    flat(rrect(22, 36, 20, 12, 2), '#f5ecd2'),
    flat(rrect(26, 40, 12, 4, 1), '#c0392b'),
    line('M25 28q-2 3-2 6', '#8fe39a', 2.2),
  ],

  nappy: [
    solid('M8 18h48v4q0 14-8 22q-6 6-16 8q-10-2-16-8q-8-8-8-22Z', '#ffffff'),
    flat('M9 19h46v5H9Z', '#8fd3ff'),
    solid(rrect(4, 18, 10, 9, 3), '#ffd166'),
    solid(rrect(50, 18, 10, 9, 3), '#ffd166'),
    flat(ellipse(26, 34, 2) + ellipse(38, 34, 2) + ellipse(32, 42, 2), '#ffb3c7'),
    line('M20 44q12 8 24 0', '#d5dde8', 2),
  ],

  'vacuum-bag': [
    solid(rrect(14, 10, 36, 46, 4), '#e9d8b4'),
    solid(rrect(10, 10, 44, 13, 3), '#5b6b80'),
    solid(ellipse(32, 16.5, 4.5), '#1d2533'),
    line('M20 32h24M20 39h24M20 46h16', '#c7b28a', 2),
  ],

  paint: [
    line('M14 20q18-18 36 0', INK, 3),
    solid('M12 22h40v28q0 6-6 6H18q-6 0-6-6Z', '#c8ced8'),
    solid(rrect(10, 18, 44, 8, 3), '#a9b2bf'),
    flat('M12.5 26h39v6q-4 0-4 5t-4 5t-4-5V32H33v10q0 3-3 3t-3-3V32H12.5Z', '#3a86ff'),
    line('M18 46h8', '#ffffff', 2),
  ],
};

export function itemArt(id: ItemId): readonly ArtShape[] | undefined {
  return ITEM_ART[id];
}

/** Emoji for plain-text places (toasts, share card); empty when the emoji would mislead. */
export function textEmoji(item: { id: ItemId; emoji: string }): string {
  return ITEM_ART[item.id] ? '' : item.emoji;
}
