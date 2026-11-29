import type { Strings } from '../../../app/i18n';
import type { HudSnapshot } from '../../../game/engine';
import { MAX_LIVES } from '../../../game/session';
import { Button, cx } from '../../components';

const label = 'font-display text-[.58rem] font-semibold tracking-[.14em] text-muted';

interface Props {
  hud: HudSnapshot | null;
  practice: boolean;
  t: Strings;
  onPause(): void;
  onDone(): void;
}

export function Hud({ hud, practice, t, onPause, onDone }: Props) {
  const lives = hud?.lives ?? MAX_LIVES;
  return (
    <header class="grid min-h-[52px] grid-cols-[1fr_auto_1fr] items-center rounded-2xl border border-line bg-linear-150 from-panel-2/95 to-[#0e1e34]/95 py-1.5 pr-2 pl-4 landscape-short:col-span-2 landscape-short:min-h-11 landscape-short:py-0.5">
      <div class="flex flex-col gap-0.5">
        <span class={label}>{t.score}</span>
        <b class="font-display text-2xl leading-none font-bold tabular-nums phone:text-[1.3rem]">{hud?.score ?? 0}</b>
      </div>
      <div class="flex justify-center">
        {practice ? <span class={cx(label, 'text-accent')}>{t.noTimer}</span> : <TimerRing seconds={hud?.seconds ?? 60} fraction={hud?.timeFraction ?? 1} />}
      </div>
      <div class="flex items-center justify-end gap-2.5">
        {!practice && <Hearts lives={lives} label={t.lives} />}
        {practice ? (
          <Button size="sm" onClick={onDone}>{t.done}</Button>
        ) : (
          <button
            aria-label={t.pause}
            onClick={onPause}
            class="grid size-10 flex-none place-items-center rounded-full border border-line-2 bg-white/5 text-muted hover:border-accent hover:text-fg"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" /></svg>
          </button>
        )}
      </div>
    </header>
  );
}

function TimerRing({ seconds, fraction }: { seconds: number; fraction: number }) {
  const urgent = seconds <= 10;
  const fill = urgent ? 'var(--color-danger)' : 'var(--accent)';
  const track = urgent ? '#4a3043' : '#2c3d55';
  return (
    <span
      role="timer"
      aria-label={`${seconds} s`}
      class={cx('relative grid size-11 place-items-center rounded-full landscape-short:size-9', urgent && 'animate-urgent')}
      style={{ background: `conic-gradient(${fill} ${fraction * 100}%, ${track} 0)` }}
    >
      <span class={cx('absolute inset-1 rounded-full', urgent ? 'bg-[#2c1b2d]' : 'bg-[#11233a]')} />
      <i class="relative font-display text-[.9rem] font-bold not-italic tabular-nums">{seconds}</i>
    </span>
  );
}

function Hearts({ lives, label: ariaLabel }: { lives: number; label: string }) {
  return (
    <span class="flex gap-0.5 text-lg leading-none" aria-label={`${ariaLabel}: ${lives}`}>
      {Array.from({ length: MAX_LIVES }, (_, i) => (
        <span key={i} aria-hidden="true" class={cx('transition', i < lives ? 'text-danger [text-shadow:0_0_10px_#ff667055]' : 'scale-85 text-[#3a4a60]')}>♥</span>
      ))}
    </span>
  );
}
