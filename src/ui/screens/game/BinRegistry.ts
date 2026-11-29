import type { StreamKind } from '../../../data/types';
import type { DropTargets } from '../../../game/engine';

const DROP_SLOP = { x: 6, top: 10, bottom: 6 };

/**
 * Tracks the bin buttons in the DOM. Gives the engine its drop targets and
 * runs the bin animations (FLIP when bins swap places, bounce on a correct sort).
 */
export class BinRegistry implements DropTargets {
  private readonly elements = new Map<StreamKind, HTMLElement>();
  private readonly refs = new Map<StreamKind, (el: HTMLElement | null) => void>();
  private snapshot: Map<StreamKind, DOMRect> | null = null;

  /** Stable ref callback per bin, so Preact doesn't detach/attach on every render. */
  ref(kind: StreamKind): (el: HTMLElement | null) => void {
    let ref = this.refs.get(kind);
    if (!ref) {
      ref = (el) => (el ? this.elements.set(kind, el) : this.elements.delete(kind));
      this.refs.set(kind, ref);
    }
    return ref;
  }

  binAt(x: number, y: number): StreamKind | null {
    for (const [kind, el] of this.elements) {
      const r = el.getBoundingClientRect();
      if (x >= r.left - DROP_SLOP.x && x <= r.right + DROP_SLOP.x && y >= r.top - DROP_SLOP.top && y <= r.bottom + DROP_SLOP.bottom) return kind;
    }
    return null;
  }

  binCenters(): { kind: StreamKind; x: number }[] {
    return [...this.elements].map(([kind, el]) => {
      const r = el.getBoundingClientRect();
      return { kind, x: r.left + r.width / 2 };
    });
  }

  bounce(kind: StreamKind): void {
    this.elements.get(kind)?.animate?.(
      [{ transform: 'translateY(0)' }, { transform: 'translateY(-6px) scale(1.04)' }, { transform: 'translateY(0)' }],
      { duration: 220 },
    );
  }

  /** FLIP step 1: remember positions before the order changes. */
  capture(): void {
    this.snapshot = new Map([...this.elements].map(([kind, el]) => [kind, el.getBoundingClientRect()]));
  }

  /** FLIP step 2 (in a layout effect): animate each bin from its old to its new position. */
  play(): void {
    const before = this.snapshot;
    this.snapshot = null;
    if (!before) return;
    for (const [kind, el] of this.elements) {
      const from = before.get(kind);
      if (!from) continue;
      const to = el.getBoundingClientRect();
      const dx = from.left - to.left;
      const dy = from.top - to.top;
      if (Math.abs(dx) + Math.abs(dy) < 1) continue;
      el.animate?.([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
  }
}
