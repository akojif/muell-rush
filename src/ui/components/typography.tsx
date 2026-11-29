import type { ComponentChildren } from 'preact';
import { cx } from './cx';

export function Eyebrow({ children, class: className }: { children: ComponentChildren; class?: string }) {
  return <div class={cx('font-display text-[.68rem] font-semibold tracking-[.18em] text-accent', className)}>{children}</div>;
}

export function Title({ children, display = false, class: className }: { children: ComponentChildren; display?: boolean; class?: string }) {
  return (
    <h1 class={cx('mt-2.5 mb-3.5 font-display font-bold leading-[.98] tracking-[-.05em]', display ? 'text-[clamp(2.4rem,9vw,4.6rem)]' : 'text-[clamp(2rem,7vw,3.6rem)]', className)}>
      {children}
    </h1>
  );
}

export function Kbd({ children, class: className }: { children: ComponentChildren; class?: string }) {
  return <kbd class={cx('rounded-[5px] border border-[#5c6d85] px-1.5 py-0.5 font-sans text-[.64rem] font-semibold text-muted', className)}>{children}</kbd>;
}
