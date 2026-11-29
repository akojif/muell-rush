import { CITIES, CITY_IDS } from '../../../data/cities';
import type { Lang } from '../../../data/types';
import { cx } from '../../components';
import { COPY } from './copy';
import { GlitchTitle } from './GlitchTitle';
import { arcadeScore, rivalryTicker } from './arcadeData';
import type { ReturningPlayer } from './types';

interface Props {
  lang: Lang;
  player: ReturningPlayer | null;
  caught: number;
  combo: number;
  reducedMotion: boolean;
  onStart(): void;
}

/** Title screen: glitch logo, blinking START, catch counter and a ticker of city rivalries. */
export function AttractScreen({ lang, player, caught, combo, reducedMotion, onStart }: Props) {
  const ticker = rivalryTicker(lang);
  return (
    <>
      {/* Taps pass through the title layer to the falling rubbish; only real controls catch them. */}
      <main class="pointer-events-none relative z-20 mx-auto flex w-full max-w-[760px] flex-1 flex-col items-center justify-center gap-5 pb-[18vh] text-center">
        <p class="font-pixel text-[8px] leading-relaxed tracking-[.2em] text-[#ffd2f0] sm:text-[10px]">{COPY.kicker[lang]}</p>

        <GlitchTitle
          reducedMotion={reducedMotion}
          lines={[
            { text: 'MÜLL', class: 'text-[clamp(3.2rem,16vw,7.5rem)] text-accent [text-shadow:0_0_22px_color-mix(in_srgb,var(--accent)_70%,transparent),6px_6px_0_#ff3b8d]' },
            { text: 'RUSH', class: 'text-[clamp(3.2rem,16vw,7.5rem)] text-fg [text-shadow:0_0_22px_#ffffff55,6px_6px_0_#3b6bff]' },
          ]}
        />

        <p class="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-lg bg-[#07091a]/75 px-3 py-2 font-pixel text-[9px] tracking-widest backdrop-blur-sm sm:text-[11px]">
          {CITY_IDS.map((id) => (
            <span key={id} style={{ color: CITIES[id].accent }} class="[text-shadow:0_0_10px_currentColor]">
              ● {CITIES[id].name[lang].toUpperCase()}
            </span>
          ))}
        </p>

        <button
          onClick={onStart}
          class="group pointer-events-auto mt-3 animate-pulse-ring rounded-xl border-4 border-accent bg-[#0b0f24]/80 px-7 py-4 font-pixel text-sm text-accent shadow-[0_0_30px_color-mix(in_srgb,var(--accent)_45%,transparent),inset_0_0_20px_color-mix(in_srgb,var(--accent)_25%,transparent)] transition hover:scale-105 active:scale-95 sm:text-base"
        >
          <span class={cx(!reducedMotion && 'animate-blink')}>▶ </span>
          {player ? `${COPY.continueAs[lang]} ${player.name.toUpperCase()}` : COPY.pressStart[lang]}
        </button>

        <div class="flex min-h-[44px] flex-col items-center gap-1.5" aria-live="polite">
          {caught > 0 ? (
            <p class="font-pixel text-[10px] text-fg">
              {COPY.sorted[lang]} <span class="text-accent">{arcadeScore(caught, 3)}</span>
              {combo > 1 && <span key={combo} class="ml-3 inline-block animate-drop-in text-[#ff3b8d]">{COPY.combo[lang]} ×{combo}</span>}
            </p>
          ) : (
            !reducedMotion && <p class="text-sm text-[#c9b8ff]">👆 {COPY.toyHint[lang]}</p>
          )}
        </div>
      </main>

      {/* City rivalry ticker */}
      <div class="relative z-20 -mx-[calc(16px+env(safe-area-inset-left))] overflow-hidden border-y-2 border-[#ff3b8d]/60 bg-[#07091a]/85 py-2.5" aria-hidden="true">
        <div class={cx('flex w-max gap-8 whitespace-nowrap font-pixel text-[9px] sm:text-[10px]', !reducedMotion && 'animate-marquee')}>
          {[...ticker, ...ticker].map((entry, i) => (
            <span key={i} class="text-[#e8e8ff]">
              <span style={{ color: entry.city.accent }}>{entry.city.name[lang].toUpperCase()}</span> {entry.text.toUpperCase()}
              <span class="ml-8 text-[#ff3b8d]">★</span>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
