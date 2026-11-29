import { CITIES } from '../../data/cities';
import { useApp } from '../../app/context';
import { store } from '../../storage';
import { Button, SubPage, cx } from '../components';

export function Players() {
  const { player, lang, t, go, refresh } = useApp();
  const players = store.players();
  return (
    <SubPage eyebrow={t.localDevice} title={t.switchPlayer}>
      <div class="mt-1.5 mb-[18px] grid gap-2">
        {players.map((p) => {
          const active = p.id === player.id;
          const best = store.progress(p, p.settings.city).bestScore;
          return (
            <div key={p.id} class={cx('flex items-center gap-2 rounded-[15px] border py-1.5 pr-2 pl-1.5', active ? 'border-accent/55 bg-accent/6' : 'border-white/8 bg-white/[.02]')}>
              <button
                class="flex min-h-[52px] min-w-0 flex-1 items-center gap-3 px-1.5 py-1 text-left"
                onClick={() => {
                  store.setActive(p.id);
                  refresh();
                  go({ name: 'menu' });
                }}
              >
                <span class="text-[1.8rem]" aria-hidden="true">{p.avatar}</span>
                <span class="grid min-w-0">
                  <b class="truncate text-[.92rem]">{p.name}</b>
                  <small class="text-[.74rem] text-muted">{CITIES[p.settings.city].name[lang]} · {active ? t.playing : `${best} ${t.best}`}</small>
                </span>
              </button>
              {!active && (
                <button
                  aria-label={`${t.deletePlayer}: ${p.name}`}
                  class="grid size-10 flex-none place-items-center rounded-full border border-line-2 bg-white/5 text-muted hover:border-danger hover:text-danger"
                  onClick={() => {
                    if (globalThis.confirm?.(t.confirmDelete(p.name))) {
                      store.deletePlayer(p.id);
                      refresh();
                      go({ name: 'players' });
                    }
                  }}
                >
                  ✕
                </button>
              )}
            </div>
          );
        })}
      </div>
      <Button variant="primary" wide onClick={() => go({ name: 'new-player' })}>＋ {t.addPlayer}</Button>
    </SubPage>
  );
}
