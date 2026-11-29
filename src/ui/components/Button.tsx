import type { JSX, Ref } from 'preact';
import { cx } from './cx';

type ButtonProps = JSX.HTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost';
  size?: 'md' | 'sm';
  wide?: boolean;
  type?: 'button' | 'submit';
  disabled?: boolean;
  buttonRef?: Ref<HTMLButtonElement>;
};

export function Button({ variant = 'ghost', size = 'md', wide, class: className, type = 'button', buttonRef, ...rest }: ButtonProps) {
  return (
    <button
      ref={buttonRef}
      type={type}
      class={cx(
        'inline-flex items-center justify-center gap-1.5 rounded-full border font-display font-bold tracking-wider transition',
        'enabled:hover:-translate-y-px enabled:active:translate-y-px',
        size === 'md' ? 'min-h-12 px-5 py-3 text-[.8rem]' : 'min-h-9 px-3.5 py-1.5 text-[.72rem]',
        variant === 'primary'
          ? 'border-accent bg-accent text-on-accent shadow-[0_8px_26px] shadow-accent/20 enabled:hover:brightness-105'
          : 'border-line-2 bg-white/5 text-fg enabled:hover:border-[#a4bbd5] enabled:hover:bg-white/10',
        wide && 'w-full',
        className as string,
      )}
      {...rest}
    />
  );
}
