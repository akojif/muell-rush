import type { ComponentChildren } from 'preact';
import { useApp } from '../../app/context';
import { cx } from './cx';
import { Brand } from './brand';
import { Panel } from './Panel';
import { Eyebrow, Title } from './typography';

export function BackButton({ onClick, label }: { onClick(): void; label: string }) {
  return (
    <button class="mb-2.5 inline-block py-2 text-[.82rem] text-muted hover:text-accent" onClick={onClick}>
      ← {label}
    </button>
  );
}

const chip = 'inline-flex min-h-[38px] min-w-0 items-center gap-2 rounded-full border border-line bg-[#13253c]/75 px-3 py-1.5 text-[.8rem] font-semibold hover:border-accent';

export function TopBar({ children }: { children?: ComponentChildren }) {
  return <header class="mb-3.5 flex min-h-12 items-center justify-between gap-2.5">{children}</header>;
}

// ── Page scaffolding ────────────────────────────────────────────────────────

/** Safe-area aware page column used by every non-game screen. */

/** Safe-area aware page column used by every non-game screen. */
export function Page({ children, width = 'md' }: { children: ComponentChildren; width?: 'sm' | 'md' | 'lg' }) {
  return (
    <div
      class={cx(
        'mx-auto animate-enter px-[calc(16px+env(safe-area-inset-left))] pt-[calc(10px+env(safe-area-inset-top))] pb-[calc(28px+env(safe-area-inset-bottom))]',
        width === 'lg' ? 'w-full max-w-[1040px]' : width === 'sm' ? 'w-full max-w-[520px]' : 'w-full max-w-[720px]',
      )}
    >
      {children}
    </div>
  );
}

/** Page with the signed-in top bar (brand, city chip, player chip). */

/** Page with the signed-in top bar (brand, city chip, player chip). */
export function Shell({ children, wide = false }: { children: ComponentChildren; wide?: boolean }) {
  const { player, city, lang, go } = useApp();
  return (
    <Page width={wide ? 'lg' : 'md'}>
      <TopBar>
        <button class="py-1.5" onClick={() => go({ name: 'landing' })} aria-label="Title screen">
          <Brand />
        </button>
        <div class="flex min-w-0 gap-2">
          <button class={chip} onClick={() => go({ name: 'city' })}>
            <span class="size-2 rounded-full bg-accent shadow-[0_0_8px] shadow-accent" aria-hidden="true" />
            {city.name[lang]}
          </button>
          <button class={chip} onClick={() => go({ name: 'profile' })}>
            <span aria-hidden="true">{player.avatar}</span>
            <span class="max-w-[11ch] truncate">{player.name}</span>
          </button>
        </div>
      </TopBar>
      <main>{children}</main>
    </Page>
  );
}

export function SubPage({ eyebrow, title, children }: { eyebrow: string; title: string; children: ComponentChildren }) {
  const { t, go } = useApp();
  return (
    <Shell>
      <Panel class="p-[clamp(20px,5vw,36px)]">
        <BackButton label={t.back} onClick={() => go({ name: 'menu' })} />
        <Eyebrow>{eyebrow}</Eyebrow>
        <Title>{title}</Title>
        {children}
      </Panel>
    </Shell>
  );
}
