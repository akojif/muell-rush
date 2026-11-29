import { cx } from '../../components';

/**
 * Chunky logo with an RGB-split glitch: two coloured copies are clipped and
 * shifted in short bursts. Letters drop in one by one on first paint.
 */
export function GlitchTitle({ lines, reducedMotion }: { lines: { text: string; class: string }[]; reducedMotion: boolean }) {
  let index = 0;
  return (
    <h1 class="font-pixel leading-[1.05] tracking-tight select-none" aria-label={lines.map((l) => l.text).join(' ')}>
      {lines.map((line) => (
        <span key={line.text} class="relative block" aria-hidden="true">
          <span class={cx('relative block', line.class)}>
            {[...line.text].map((ch) => {
              const delay = index++ * 70;
              return (
                <span key={`${ch}${delay}`} class={cx('inline-block', !reducedMotion && 'animate-drop-in')} style={{ animationDelay: `${delay}ms` }}>
                  {ch}
                </span>
              );
            })}
          </span>
          {!reducedMotion && (
            <>
              <span class="absolute inset-0 animate-glitch-a text-[#ff3b8d] mix-blend-screen">{line.text}</span>
              <span class="absolute inset-0 animate-glitch-b text-[#3bf0ff] mix-blend-screen">{line.text}</span>
            </>
          )}
        </span>
      ))}
    </h1>
  );
}
