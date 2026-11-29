import type { ComponentChildren } from 'preact';
import type { Lang } from '../../data/types';
import { cx } from './cx';

export const rowClass = 'flex min-h-[58px] w-full items-center justify-between gap-3 border-b border-white/8 px-0.5 py-2 text-left text-[.92rem]';

export function Toggle({ label, on, onLabel, offLabel, onClick }: { label: string; on: boolean; onLabel: string; offLabel: string; onClick(): void }) {
  return (
    <button class={rowClass} role="switch" aria-checked={on} onClick={onClick}>
      <span>{label}</span>
      <span class={cx('relative h-7 w-12 flex-none rounded-full transition-colors', on ? 'bg-accent' : 'bg-[#34465e]')}>
        <span class={cx('absolute top-[3px] left-[3px] size-[22px] rounded-full transition-transform', on ? 'translate-x-5 bg-on-accent' : 'bg-[#dbe5f2]')} />
        <span class="sr-only">{on ? onLabel : offLabel}</span>
      </span>
    </button>
  );
}

export function LangSwitch({ value, onChange, labels, ariaLabel }: { value: Lang; onChange(lang: Lang): void; labels: Record<Lang, string>; ariaLabel: string }) {
  return (
    <span class="inline-flex rounded-full border border-line bg-[#0a1729] p-[3px]" role="group" aria-label={ariaLabel}>
      {(['de', 'en'] as const).map((l) => (
        <button
          key={l}
          aria-pressed={l === value}
          onClick={() => onChange(l)}
          class={cx('min-h-8 rounded-full px-3 py-1 font-display text-[.74rem] font-semibold tracking-wider', l === value ? 'bg-accent text-on-accent' : 'text-muted')}
        >
          {labels[l]}
        </button>
      ))}
    </span>
  );
}

/** Horizontal scrolling pill filter row (A–Z filters, leaderboard tabs). */

/** Horizontal scrolling pill filter row (A–Z filters, leaderboard tabs). */
export function PillRow({ children, role = 'group' }: { children: ComponentChildren; role?: 'group' | 'tablist' }) {
  return <div class="-mx-0.5 flex gap-1.5 overflow-x-auto px-0.5 pt-0.5 pb-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role={role}>{children}</div>;
}

export function Pill({ active, color, children, onClick, role, ariaSelected }: { active: boolean; color?: string; children: ComponentChildren; onClick(): void; role?: 'tab'; ariaSelected?: boolean }) {
  return (
    <button
      role={role}
      aria-selected={ariaSelected}
      onClick={onClick}
      style={color ? { '--chip': color } : undefined}
      class={cx(
        'min-h-9 flex-none whitespace-nowrap rounded-full border px-3 py-1.5 text-[.76rem] font-semibold',
        active ? (color ? 'border-(--chip) bg-(--chip) text-on-accent' : 'border-accent bg-accent text-on-accent') : 'border-line bg-white/[.03] text-muted',
      )}
    >
      {children}
    </button>
  );
}
