import { describe, expect, it } from 'vitest';
import { binState, gameUiReducer, initialUiState, nextBinOrder } from '../src/ui/screens/game/gameUiState';
import { binSpan } from '../src/ui/screens/game/BinTray';
import type { StreamKind } from '../src/data/types';

const order: StreamKind[] = ['packaging', 'paper', 'glass', 'bio', 'rest', 'deposit', 'dropoff'];

describe('game UI reducer', () => {
  it('only expires the toast that scheduled the timeout', () => {
    let s = gameUiReducer(initialUiState(order), { type: 'toast', toast: { id: 1, text: 'a', good: true } });
    s = gameUiReducer(s, { type: 'toast', toast: { id: 2, text: 'b', good: true } });
    s = gameUiReducer(s, { type: 'expire', key: 'toast', id: 1 }); // stale timer
    expect(s.toast?.id).toBe(2);
    s = gameUiReducer(s, { type: 'expire', key: 'toast', id: 2 });
    expect(s.toast).toBeNull();
  });

  it('keeps identity when hover does not change (no re-render)', () => {
    const s = initialUiState(order);
    expect(gameUiReducer(s, { type: 'hover', kind: null })).toBe(s);
  });

  it('applies a shuffle and clears the notice later', () => {
    let s = gameUiReducer(initialUiState(order), { type: 'shuffle', order: [...order].reverse(), id: 7 });
    expect(s.order[0]).toBe('dropoff');
    expect(s.shuffleId).toBe(7);
    s = gameUiReducer(s, { type: 'expire', key: 'shuffle', id: 7 });
    expect(s.shuffleId).toBeNull();
  });

  it('prioritises reveal over wrong over hover', () => {
    const flash = { id: 1, correct: 'bio' as const, wrong: 'rest' as const };
    expect(binState({ flash, hover: 'bio' }, 'bio')).toBe('reveal');
    expect(binState({ flash, hover: 'rest' }, 'rest')).toBe('wrong');
    expect(binState({ flash: null, hover: 'paper' }, 'paper')).toBe('hover');
    expect(binState({ flash: null, hover: null }, 'paper')).toBeNull();
  });
});

describe('bin order', () => {
  it('always changes the order', () => {
    expect(nextBinOrder(order, (list) => [...list])).not.toEqual(order);
    expect(nextBinOrder(['bio'], (list) => [...list])).toEqual(['bio']);
  });
});

describe('bin grid spans', () => {
  it('lays out 7 bins as 4 + 3 on phones and spans the odd last tile in landscape', () => {
    const spans = order.map((_, i) => binSpan(7, i));
    expect(spans.slice(0, 4).every((s) => s.includes('phone:col-span-3'))).toBe(true);
    expect(spans.slice(4).every((s) => s.includes('phone:col-span-4'))).toBe(true);
    expect(spans[6]).toContain('landscape-short:col-span-2');
    expect(binSpan(6, 5)).toContain('phone:col-span-4');
  });
});
