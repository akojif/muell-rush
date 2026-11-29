import { useRef, useState } from 'preact/hooks';
import type { Lang } from '../../../data/types';
import { ITEMS } from '../../../data/items';

interface Drop {
  key: number;
  item: number;
  left: number;
  duration: number;
  delay: number;
  size: number;
  spin: number;
}

interface Burst {
  key: number;
  x: number;
  y: number;
  emoji: string;
  label: string;
  combo: number;
}

const DROPS = 12;
let seq = 1;

/** Spread drops over the width; negative delays so the screen starts full, not empty. */
function makeDrop(slot: number, first: boolean): Drop {
  const r = (n: number) => ((seq * 9301 + slot * 49297 + n * 233) % 1000) / 1000;
  const key = seq++;
  return {
    key,
    item: Math.floor(r(1) * ITEMS.length),
    left: Math.min(92, Math.max(2, (slot / DROPS) * 100 + r(2) * 6)),
    duration: 6.5 + r(3) * 5,
    delay: first ? -r(4) * 10 : r(4) * 1.5,
    size: 2 + r(5) * 1.4,
    spin: (r(6) > 0.5 ? 1 : -1) * (120 + r(7) * 200),
  };
}

interface Props {
  lang: Lang;
  reducedMotion: boolean;
  /** Called with the current combo (1 for a single catch). */
  onCatch(combo: number): void;
}

const COMBO_WINDOW_MS = 900;

/**
 * A toy on the title screen: rubbish rains down and can be tapped. Each drop
 * is a button moved by a CSS animation, so hit-testing follows it for free.
 */
export function SortingToy({ lang, reducedMotion, onCatch }: Props) {
  const [drops, setDrops] = useState(() => Array.from({ length: DROPS }, (_, i) => makeDrop(i, true)));
  const [bursts, setBursts] = useState<Burst[]>([]);
  const container = useRef<HTMLDivElement>(null);
  const combo = useRef({ count: 0, at: 0 });

  if (reducedMotion) return null;

  const pop = (slot: number, el: HTMLElement) => {
    const box = container.current?.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const drop = drops[slot];
    if (!box || !drop) return;
    const now = performance.now();
    combo.current = { count: now - combo.current.at < COMBO_WINDOW_MS ? combo.current.count + 1 : 1, at: now };
    const item = ITEMS[drop.item] ?? ITEMS[0];
    const burst: Burst = {
      key: drop.key,
      x: r.left - box.left + r.width / 2,
      y: r.top - box.top + r.height / 2,
      emoji: item?.emoji ?? '♻️',
      label: item?.name[lang] ?? '',
      combo: combo.current.count,
    };
    setBursts((list) => [...list.slice(-6), burst]);
    setTimeout(() => setBursts((list) => list.filter((b) => b.key !== burst.key)), 950);
    setDrops((list) => list.map((d, i) => (i === slot ? makeDrop(slot, false) : d)));
    onCatch(combo.current.count);
  };

  return (
    <div ref={container} class="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {drops.map((d, slot) => {
        const item = ITEMS[d.item];
        return (
          <button
            key={d.key}
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onPointerDown={(e) => {
              e.stopPropagation();
              pop(slot, e.currentTarget);
            }}
            class="pointer-events-auto absolute top-0 grid size-[1.6em] animate-fall place-items-center opacity-80 drop-shadow-[0_0_10px_#ffffff55] hover:opacity-100"
            style={{ left: `${d.left}%`, fontSize: `${d.size}rem`, animationDuration: `${d.duration}s`, animationDelay: `${d.delay}s`, '--spin': `${d.spin}deg` }}
          >
            {item?.emoji}
          </button>
        );
      })}

      {bursts.map((b) => (
        <div key={b.key} class="absolute" style={{ left: `${b.x}px`, top: `${b.y}px` }}>
          {/* Shockwave ring */}
          <span class="absolute left-0 top-0 size-16 animate-burst rounded-full border-4 border-accent" />
          {/* Score + item name float up */}
          <span class="absolute left-0 -top-6 animate-float-up whitespace-nowrap text-center font-pixel text-[10px] text-accent [text-shadow:0_0_8px_currentColor]">
            +{b.combo > 1 ? b.combo : 1}
            {b.combo > 1 && <span class="text-[#ff3b8d]"> ×{b.combo}</span>}
            <span class="mt-1.5 block font-sans text-xs font-semibold text-fg [text-shadow:0_1px_4px_#000]">
              {b.emoji} {b.label}
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}
