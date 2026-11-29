import type { ComponentChildren } from 'preact';
import { cx } from './cx';

export function Panel({ class: className, children, as: Tag = 'section' }: { class?: string; children: ComponentChildren; as?: 'section' | 'aside' | 'nav' | 'div' | 'form' }) {
  return (
    <Tag class={cx('rounded-[20px] border border-line bg-linear-150 from-panel-2/95 to-[#0e1e34]/95 shadow-[0_22px_60px_#0005,inset_0_1px_#ffffff0d]', className)}>
      {children}
    </Tag>
  );
}
