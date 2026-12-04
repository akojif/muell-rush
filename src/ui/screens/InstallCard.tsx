import { useState } from 'preact/hooks';
import type { Strings } from '../../app/i18n';
import { trackScreen } from '../../analytics';
import { dismissInstall, installOffer, promptInstall, type InstallKind } from '../install';
import { Button } from '../components';

/** Gentle "add to home screen" card for the results screen. Renders nothing when it doesn't apply. */
export function InstallCard({ gamesPlayed, t }: { gamesPlayed: number; t: Strings }) {
  const [kind, setKind] = useState<InstallKind | null>(() => {
    const offer = installOffer(gamesPlayed);
    if (offer) trackScreen('install', `shown-${offer}`);
    return offer;
  });
  if (!kind) return null;

  const close = () => {
    dismissInstall();
    trackScreen('install', 'dismissed');
    setKind(null);
  };

  const install = async () => {
    const accepted = await promptInstall();
    trackScreen('install', accepted ? 'accepted' : 'dismissed');
    setKind(null);
  };

  return (
    <aside class="mb-4 rounded-[14px] border border-accent/40 bg-accent/8 p-3.5 text-left" aria-labelledby="install-title">
      <div class="flex items-start gap-3">
        <img src="/icon-192.png" alt="" width="44" height="44" class="size-11 flex-none rounded-xl" />
        <div class="flex-1">
          <p id="install-title" class="font-display font-bold">{t.installTitle}</p>
          <p class="mt-0.5 text-[.82rem] leading-snug text-muted">{t.installBody}</p>
        </div>
        <button aria-label={t.installLater} onClick={close} class="-mt-1 -mr-1 grid size-8 place-items-center rounded-full text-muted hover:text-fg">✕</button>
      </div>
      {kind === 'native' ? (
        <Button variant="primary" wide class="mt-3" onClick={install}>⬇ {t.installButton}</Button>
      ) : (
        <ol class="mt-3 grid gap-1.5 text-[.84rem]">
          <li>1. {t.installIosShare} <span aria-hidden="true" class="inline-block rounded-md border border-white/20 px-1.5">⬆︎</span></li>
          <li>2. {t.installIosAdd}</li>
        </ol>
      )}
    </aside>
  );
}
