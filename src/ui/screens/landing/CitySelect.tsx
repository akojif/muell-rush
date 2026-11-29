import type { CityId, Lang } from '../../../data/types';
import { CITIES, CITY_IDS } from '../../../data/cities';
import { ITEMS } from '../../../data/items';
import { Skyline, cx } from '../../components';
import { COPY } from './copy';
import { cityStats } from './arcadeData';

interface Props {
  lang: Lang;
  selected: CityId;
  onSelect(id: CityId): void;
  onConfirm(): void;
  onBack(): void;
}

/** Fighting-game style "character select" for the three cities. */
export function CitySelect({ lang, selected, onSelect, onConfirm, onBack }: Props) {
  const index = CITY_IDS.indexOf(selected);
  const step = (delta: number) => onSelect(CITY_IDS[(index + delta + CITY_IDS.length) % CITY_IDS.length] as CityId);
  let swipeX: number | null = null;

  return (
    <main class="relative z-20 mx-auto flex w-full max-w-[1040px] flex-1 flex-col justify-center gap-5 pb-6">
      <div class="text-center">
        <p class="font-pixel text-[9px] tracking-[.3em] text-[#ff3b8d]">{COPY.player1[lang]}</p>
        <h2 class="mt-3 font-pixel text-[clamp(1rem,5vw,1.8rem)] leading-snug text-fg [text-shadow:4px_4px_0_#3b6bff]">{COPY.selectTitle[lang]}</h2>
        <p class="mt-3 text-sm text-[#c9b8ff]">{COPY.selectSub[lang]}</p>
      </div>

      <div
        class="relative grid items-stretch gap-4 md:grid-cols-3"
        onPointerDown={(e) => (swipeX = e.clientX)}
        onPointerUp={(e) => {
          if (swipeX !== null && Math.abs(e.clientX - swipeX) > 40) step(e.clientX < swipeX ? 1 : -1);
          swipeX = null;
        }}
      >
        {/* Mobile arrows */}
        <button aria-label="Previous city" onClick={() => step(-1)} class="absolute top-1/2 -left-1 z-30 grid size-11 -translate-y-1/2 place-items-center rounded-full border-2 border-white/30 bg-[#07091a]/80 font-pixel text-xs md:hidden">◀</button>
        <button aria-label="Next city" onClick={() => step(1)} class="absolute top-1/2 -right-1 z-30 grid size-11 -translate-y-1/2 place-items-center rounded-full border-2 border-white/30 bg-[#07091a]/80 font-pixel text-xs md:hidden">▶</button>

        {CITY_IDS.map((id) => {
          const city = CITIES[id];
          const active = id === selected;
          const special = city.powerUps.slow;
          return (
            <button
              key={id}
              onClick={() => (active ? onConfirm() : onSelect(id))}
              aria-pressed={active}
              style={{ '--city': city.accent }}
              class={cx(
                'relative mx-8 flex-col overflow-hidden rounded-2xl border-4 bg-[#0a0d22] p-5 text-left transition duration-300 md:mx-0',
                active
                  ? 'flex scale-100 border-(--city) shadow-[0_0_40px] shadow-(--city)/50 md:scale-105'
                  : // Dim with filters, not opacity, so the backdrop never shows through the card.
                  'hidden border-white/15 brightness-[.6] saturate-50 hover:brightness-90 md:flex md:scale-95',
              )}
            >
              {active && <span class="absolute top-3 right-3 font-pixel text-[9px] text-(--city) animate-blink">P1</span>}
              <span class="font-pixel text-[clamp(1.2rem,5vw,1.6rem)] text-(--city) [text-shadow:0_0_14px_currentColor]">{city.name[lang].toUpperCase()}</span>
              <span class="mt-2 text-xs text-[#b9c3e6]">{city.region[lang]}</span>

              <div class="relative my-4 h-24 rounded-lg border border-white/10 bg-[linear-gradient(180deg,#120a2e,#2a1450)]">
                <Skyline city={id} color={city.accent} class="absolute inset-x-0 bottom-0 h-full w-full drop-shadow-[0_0_8px_var(--city)]" />
              </div>

              <dl class="grid gap-2.5">
                {cityStats(id).map((s) => (
                  <div key={s.kind} class="grid grid-cols-[64px_1fr_24px] items-center gap-2 font-pixel text-[8px]">
                    <dt class="text-[#b9c3e6]">{COPY.stat[s.kind]?.[lang]}</dt>
                    <dd class="flex h-3 gap-[3px]" aria-label={`${s.count}/${ITEMS.length}`}>
                      {Array.from({ length: 10 }, (_, i) => (
                        <span key={i} class={cx('flex-1 rounded-[2px]', i < Math.round(s.level * 10) ? 'bg-(--city) shadow-[0_0_6px_var(--city)]' : 'bg-white/10')} />
                      ))}
                    </dd>
                    <span class="text-right text-fg">{s.count}</span>
                  </div>
                ))}
              </dl>

              <p class="mt-4 border-t border-white/10 pt-3 text-xs text-[#d8dcf5]">
                <span class="font-pixel text-[8px] text-[#ff3b8d]">{COPY.special[lang]} </span>
                {special.emoji} {special.name[lang]} · {city.tagline[lang]}
              </p>
            </button>
          );
        })}
      </div>

      <div class="flex justify-center gap-1.5 md:hidden" aria-hidden="true">
        {CITY_IDS.map((id) => <span key={id} class={cx('h-1.5 rounded-full transition-all', id === selected ? 'w-6 bg-accent' : 'w-1.5 bg-white/30')} />)}
      </div>

      <div class="flex flex-wrap items-center justify-center gap-3">
        <button onClick={onBack} class="rounded-xl border-2 border-white/25 bg-[#0b0f24] px-5 py-3.5 font-pixel text-[10px] text-[#c9b8ff] hover:border-white/60">◀ {COPY.back[lang]}</button>
        <button
          onClick={onConfirm}
          style={{ '--city': CITIES[selected].accent }}
          class="animate-pulse-ring rounded-xl border-4 border-(--city) bg-(--city) px-8 py-3.5 font-pixel text-xs text-[#0b0f24] shadow-[0_0_30px] shadow-(--city)/60 transition hover:scale-105 active:scale-95"
        >
          {COPY.start[lang]} ▶
        </button>
      </div>
      <p class="hidden text-center font-pixel text-[8px] text-[#8a8fb8] md:block">{COPY.keysHint[lang]}</p>
    </main>
  );
}
