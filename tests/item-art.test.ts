import { describe, expect, it } from 'vitest';
import { ITEM_ART, textEmoji } from '../src/data/itemArt';
import { ITEMS, itemById, isItemId } from '../src/data/items';

describe('hand-drawn item icons', () => {
  it('only covers real items, and every shape is visible', () => {
    for (const [id, shapes] of Object.entries(ITEM_ART)) {
      expect(isItemId(id), id).toBe(true);
      expect(shapes!.length).toBeGreaterThan(0);
      for (const s of shapes!) {
        expect(s.fill || s.stroke, `${id}: ${s.d.slice(0, 20)}`).toBeTruthy();
        expect(s.d).toMatch(/^M/);
        expect(s.d).not.toMatch(/NaN|undefined/);
      }
    }
  });

  it('draws the items that have no fitting emoji', () => {
    for (const id of ['bottle-cap', 'alu-foil', 'coffee-capsule', 'nappy'] as const) expect(ITEM_ART[id]).toBeDefined();
  });

  it('hides misleading emoji in plain text but keeps good ones', () => {
    expect(textEmoji(itemById('bottle-cap'))).toBe('');
    expect(textEmoji(itemById('banana'))).toBe('🍌');
    expect(ITEMS.every((item) => item.emoji.length > 0)).toBe(true);
  });
});
