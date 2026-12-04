import { CITIES, CITY_IDS } from '../../../data/cities';
import { Skyline, cx } from '../../components';

/** Deterministic star positions so the sky never jumps between renders. */
const STARS = Array.from({ length: 24 }, (_, i) => ({
  left: (i * 53) % 100,
  top: (i * 29) % 30,
  size: i % 7 === 0 ? 2.5 : 1.5,
  delay: -((i * 0.37) % 2.6),
}));

/** Deterministic snowflakes for the Christmas edition. */
const FLAKES = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 37) % 100,
  size: 2 + (i % 3),
  duration: 9 + ((i * 7) % 8),
  delay: -((i * 1.7) % 16),
  drift: ((i % 5) - 2) * 14,
}));

/**
 * Calm sunset stage behind the title screen: stars, a striped sun, the three
 * city skylines and a still neon grid near the bottom. Purely decorative and
 * kept low-contrast so the text in front stays the focus.
 */
export function RetroBackdrop({ reducedMotion, snow = false }: { reducedMotion: boolean; snow?: boolean }) {
  return (
    <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div class="absolute inset-0 bg-[linear-gradient(180deg,#050a18_0%,#0b1430_55%,#22123f_82%,#0a0f22_82%)]" />
      {STARS.map((s, i) => (
        <span
          key={i}
          class={cx('absolute rounded-full bg-white opacity-50', !reducedMotion && 'animate-twinkle')}
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: `${s.size}px`, height: `${s.size}px`, animationDelay: `${s.delay}s` }}
        />
      ))}

      {/* Striped sun sitting on the horizon */}
      <div
        class="absolute left-1/2 top-[82%] aspect-square w-[min(70vw,380px)] -translate-x-1/2 -translate-y-[60%] rounded-full opacity-45"
        style={{
          background: 'linear-gradient(180deg,#ffe066 0%,#ff9a3c 40%,#ff3b8d 80%)',
          maskImage: 'linear-gradient(180deg,#000 0 50%,transparent 50% 54%,#000 54% 63%,transparent 63% 67%,#000 67% 75%,transparent 75% 80%,#000 80%)',
          WebkitMaskImage: 'linear-gradient(180deg,#000 0 50%,transparent 50% 54%,#000 54% 63%,transparent 63% 67%,#000 67% 75%,transparent 75% 80%,#000 80%)',
        }}
      />

      {/* The three cities on the horizon, each in its colour */}
      <div class="absolute inset-x-0 top-[82%] flex h-[clamp(56px,11vh,110px)] -translate-y-full items-end justify-center opacity-60">
        {CITY_IDS.map((id) => (
          <Skyline key={id} city={id} color={CITIES[id].accent} class="h-full w-1/3 max-w-[300px]" />
        ))}
      </div>
      <div class="absolute inset-x-0 top-[82%] h-px bg-[#ff3b8d]/70" />

      {/* Still neon grid floor in perspective, pinned at the near (bottom) edge */}
      <div class="absolute inset-x-0 top-[82%] bottom-0 overflow-hidden bg-[#0a0a20] [perspective:240px] [perspective-origin:50%_0%]">
        <div
          class="absolute -inset-x-full bottom-0 h-[300%] origin-bottom [transform:rotateX(72deg)]"
          style={{
            backgroundImage: 'linear-gradient(#ff3b8d 2px, transparent 2px), linear-gradient(90deg, #3bf0ff 2px, transparent 2px)',
            backgroundSize: '44px 44px, 44px 44px',
            opacity: 0.3,
            maskImage: 'linear-gradient(180deg, transparent 0%, #000 50%)',
            WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 50%)',
          }}
        />
      </div>
      {/* Christmas edition: gentle snowfall (off with reduced motion) */}
      {snow && !reducedMotion && FLAKES.map((f, i) => (
        <span
          key={`snow-${i}`}
          class="absolute top-0 animate-snow rounded-full bg-white/80"
          style={{ left: `${f.left}%`, width: `${f.size}px`, height: `${f.size}px`, animationDuration: `${f.duration}s`, animationDelay: `${f.delay}s`, '--drift': `${f.drift}px` }}
        />
      ))}
    </div>
  );
}
