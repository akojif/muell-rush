import type { Bin, CityId, Lang } from '../../data/types';
import { SKYLINES } from '../../data/skylines';
import { cx } from './cx';

export function Brand() {
  return (
    <span class="inline-flex items-center gap-1.5 whitespace-nowrap font-display text-[.86rem] font-bold tracking-[.12em]">
      <span class="text-lg text-accent" aria-hidden="true">♻</span> MÜLL <b class="text-accent">RUSH</b>
    </span>
  );
}

export function Skyline({ city, class: className, color }: { city: CityId; class?: string; color?: string }) {
  const s = SKYLINES[city];
  return (
    <svg
      class={cx('block', className)}
      style={{ color: color ?? 'color-mix(in srgb, var(--accent) 40%, #6f8db0)' }}
      viewBox="0 0 400 100"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
    >
      <path d={s.fill} fill="currentColor" />
      <path d={s.stroke} fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
    </svg>
  );
}

export function BinChip({ bin, lang, full = false }: { bin: Bin; lang: Lang; full?: boolean }) {
  return (
    <span
      class="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-(--chip)/35 bg-(--chip)/15 px-2.5 py-0.5 text-[.74rem] font-bold text-(--chip)"
      style={{ '--chip': bin.color }}
    >
      <span aria-hidden="true">{bin.icon}</span>
      {full ? bin.name[lang] : bin.short[lang]}
    </span>
  );
}
