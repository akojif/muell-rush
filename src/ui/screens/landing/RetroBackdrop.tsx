import { CITIES, CITY_IDS } from '../../../data/cities';
import { Skyline, cx } from '../../components';

/** Deterministic star positions so the sky never jumps between renders. */
const STARS = Array.from({ length: 46 }, (_, i) => ({
  left: (i * 53) % 100,
  top: (i * 29) % 58,
  size: i % 7 === 0 ? 3 : i % 3 === 0 ? 2 : 1.5,
  delay: -((i * 0.37) % 2.6),
}));

/**
 * Synthwave stage: stars, a striped sunset sun, the three city skylines on the
 * horizon and a neon grid floor scrolling towards the player. Purely decorative.
 */
export function RetroBackdrop({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Sky */}
      <div class="absolute inset-0 bg-[linear-gradient(180deg,#050a18_0%,#0d1636_45%,#2a1450_62%,#0a0f22_63%)]" />
      {STARS.map((s, i) => (
        <span
          key={i}
          class={cx('absolute rounded-full bg-white', !reducedMotion && 'animate-twinkle')}
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: `${s.size}px`, height: `${s.size}px`, animationDelay: `${s.delay}s` }}
        />
      ))}

      {/* Striped sunset sun sitting on the horizon */}
      <div
        class="absolute left-1/2 top-[63%] aspect-square w-[min(78vw,460px)] -translate-x-1/2 -translate-y-[62%] rounded-full opacity-90"
        style={{
          background: 'linear-gradient(180deg,#ffe066 0%,#ff9a3c 38%,#ff3b8d 75%,#b51cff 100%)',
          maskImage: 'linear-gradient(180deg,#000 0 46%,transparent 46% 50%,#000 50% 60%,transparent 60% 64%,#000 64% 71%,transparent 71% 76%,#000 76% 82%,transparent 82% 88%,#000 88%)',
          WebkitMaskImage: 'linear-gradient(180deg,#000 0 46%,transparent 46% 50%,#000 50% 60%,transparent 60% 64%,#000 64% 71%,transparent 71% 76%,#000 76% 82%,transparent 82% 88%,#000 88%)',
          filter: 'drop-shadow(0 0 40px #ff3b8d88)',
        }}
      />

      {/* Three cities on the horizon, each in its colour */}
      <div class="absolute inset-x-0 top-[63%] flex h-[clamp(70px,16vh,150px)] -translate-y-full items-end justify-center">
        {CITY_IDS.map((id, i) => (
          <Skyline
            key={id}
            city={id}
            color={CITIES[id].accent}
            class={cx('h-full w-1/3 max-w-[340px]', i === 1 && 'z-10 scale-110')}
          />
        ))}
      </div>
      <div class="absolute inset-x-0 top-[63%] h-[2px] bg-[#ff3b8d] shadow-[0_0_18px_4px_#ff3b8daa]" />

      {/* Neon grid floor in perspective */}
      {/* Pinned at the near (bottom) edge, receding to a vanishing point on the horizon. */}
      <div class="absolute inset-x-0 top-[63%] bottom-0 overflow-hidden bg-[linear-gradient(180deg,#1a0b33,#070a1c_70%)] [perspective:240px] [perspective-origin:50%_0%]">
        <div
          class={cx('absolute -inset-x-full bottom-0 h-[300%] origin-bottom [transform:rotateX(72deg)]', !reducedMotion && 'animate-grid')}
          style={{
            backgroundImage: 'linear-gradient(#ff3b8d 2px, transparent 2px), linear-gradient(90deg, #3bf0ff 2px, transparent 2px)',
            backgroundSize: '44px 44px, 44px 44px',
            opacity: 0.6,
            maskImage: 'linear-gradient(180deg, transparent 0%, #000 45%)',
            WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 45%)',
          }}
        />
      </div>

      <CrtOverlay reducedMotion={reducedMotion} />
    </div>
  );
}

/** Scanlines, vignette and a faint flicker, on top of everything. */
export function CrtOverlay({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div class={cx('pointer-events-none absolute inset-0 z-40', !reducedMotion && 'animate-flicker')} aria-hidden="true">
      <div class="absolute inset-0 bg-[repeating-linear-gradient(0deg,#00000040_0,#00000040_1px,transparent_1px,transparent_3px)]" />
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,#000000b0_100%)]" />
    </div>
  );
}
