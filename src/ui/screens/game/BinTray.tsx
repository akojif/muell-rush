import type { City, Lang, StreamKind } from '../../../data/types';
import { binOf } from '../../../data/cities';
import { Kbd, cx } from '../../components';
import type { BinRegistry } from './BinRegistry';
import { binState, type GameUiState } from './gameUiState';

interface Props {
  city: City;
  lang: Lang;
  ui: Pick<GameUiState, 'order' | 'flash' | 'hover'>;
  registry: BinRegistry;
  onSort(kind: StreamKind): void;
}

const STATE_CLASSES = {
  reveal: 'animate-reveal border-ok shadow-[0_0_26px_#7ee2a877] ring-2 ring-ok',
  wrong: 'border-danger ring-2 ring-danger',
  hover: '-translate-y-1 border-(--bin) shadow-[0_0_24px] shadow-(--bin)/45',
} as const;

/** The row of bins. 6+ bins wrap to two rows on phones; in short landscape they form a two-column side panel. */
export function BinTray({ city, lang, ui, registry, onSort }: Props) {
  const count = ui.order.length;
  return (
    <div
      style={{ '--n': count }}
      class={cx(
        'grid grid-cols-[repeat(var(--n),minmax(0,1fr))] gap-2',
        count >= 6 && 'phone:grid-cols-12 phone:gap-1.5',
        'landscape-short:auto-rows-fr landscape-short:grid-cols-2 landscape-short:gap-1.5',
      )}
    >
      {ui.order.map((kind, index) => {
        const bin = binOf(city, kind);
        const state = binState(ui, kind);
        return (
          <button
            key={kind}
            ref={registry.ref(kind)}
            data-bin={kind}
            style={{ '--bin': bin.color }}
            aria-label={`${bin.name[lang]}, ${index + 1}`}
            // Keep focus (and the iOS double-tap zoom) away from bins during play.
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => onSort(kind)}
            class={cx(
              'relative grid min-h-16 grid-cols-[auto_1fr_auto] items-center gap-2 rounded-2xl border border-b-[3px] border-[#3c506a] border-b-(--bin)/70 px-2.5 py-2 text-left transition',
              'bg-[linear-gradient(160deg,color-mix(in_srgb,var(--bin)_10%,#13253c),#0e1d32)] hover:border-(--bin) focus-visible:border-(--bin) active:translate-y-0.5',
              'compact:grid-cols-1 compact:justify-items-center compact:gap-0.5 compact:px-1 compact:text-center',
              'phone:min-h-[60px] portrait-short:min-h-[54px] landscape-short:min-h-0 landscape-short:p-1',
              binSpan(count, index),
              state && STATE_CLASSES[state],
            )}
          >
            <span class="text-[1.45rem] drop-shadow-[0_0_8px_color-mix(in_srgb,var(--bin)_70%,transparent)] portrait-short:text-[1.2rem]" aria-hidden="true">{bin.icon}</span>
            <span class="font-display text-[.8rem] leading-tight font-semibold [overflow-wrap:anywhere] hyphens-auto compact:text-[.7rem]">{bin.short[lang]}</span>
            <Kbd class="touch:hidden compact:hidden">{index + 1}</Kbd>
          </button>
        );
      })}
    </div>
  );
}

/** Column spans on a 12-column phone grid (6 → 3+3, 7 → 4+3, 8 → 4+4); an odd last tile spans both landscape columns. */
export function binSpan(count: number, index: number): string {
  let phone = '';
  if (count === 6) phone = 'phone:col-span-4';
  else if (count === 7) phone = index < 4 ? 'phone:col-span-3' : 'phone:col-span-4';
  else if (count >= 8) phone = 'phone:col-span-3';
  const landscape = count % 2 === 1 && index === count - 1 ? 'landscape-short:col-span-2' : 'landscape-short:col-span-1';
  return `${phone} ${landscape}`;
}
