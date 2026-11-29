import type { ItemId } from '../../data/types';
import { CITIES, CITY_IDS } from '../../data/cities';
import { ITEMS, itemById } from '../../data/items';
import { textEmoji } from '../../data/itemArt';
import { useApp } from '../../app/context';
import { store } from '../../storage';
import { ACHIEVEMENTS } from '../../game/achievements';
import { BackButton, Button, Eyebrow, Panel, Shell, cx } from '../components';

const capitalise = (s: string) => (s[0]?.toUpperCase() ?? '') + s.slice(1);

export function Profile() {
  const { player, city, lang, t, go } = useApp();
  const s = player.stats;
  const progress = store.progress(player, city.id);
  const accuracy = s.attempts ? Math.round((s.totalCorrect / s.attempts) * 100) : 0;
  const mostMissed = (Object.entries(progress.missed) as [ItemId, number][]).sort((a, b) => b[1] - a[1])[0];
  const rows: [string, string | number][] = [
    [t.gamesPlayed, s.gamesPlayed],
    [t.itemsSorted, s.totalCorrect],
    [capitalise(t.accuracy), `${accuracy}%`],
    [capitalise(t.longestStreak), s.longestStreak],
    [`${t.mostMissed} (${city.name[lang]})`, mostMissed ? `${textEmoji(itemById(mostMissed[0]))} ${itemById(mostMissed[0]).name[lang]}`.trim() : '—'],
  ];
  return (
    <Shell>
      <Panel class="p-[clamp(20px,5vw,36px)]">
        <BackButton label={t.back} onClick={() => go({ name: 'menu' })} />
        <div class="mt-1 mb-[18px] flex items-center gap-4">
          <div class="grid size-[62px] place-items-center rounded-[20px] border border-accent/40 bg-accent/12 text-[2.1rem]">{player.avatar}</div>
          <div>
            <Eyebrow>{t.playerProfile}</Eyebrow>
            <h1 class="mt-1 font-display text-[clamp(2rem,7vw,2.8rem)] leading-none font-bold tracking-[-.05em]">{player.name}</h1>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2">
          {CITY_IDS.map((id) => {
            const p = store.progress(player, id);
            return (
              <div
                key={id}
                style={{ '--city': CITIES[id].accent }}
                class={cx('grid gap-0.5 rounded-[14px] border p-3', id === city.id ? 'border-(--city)/60 bg-(--city)/8' : 'border-white/8 bg-white/[.02]')}
              >
                <span class="font-display text-[.72rem] font-semibold tracking-wider text-(--city)">{CITIES[id].name[lang]}</span>
                <b class="font-display text-[1.6rem]">{p.bestScore}</b>
                <small class="text-[.68rem] text-muted">{p.collection.length}/{ITEMS.length} 🃏</small>
              </div>
            );
          })}
        </div>

        <div class="mt-3.5 mb-1.5">
          {rows.map(([label, value]) => (
            <div key={label} class="flex justify-between gap-3 border-b border-white/8 px-0.5 py-3 text-[.86rem] text-muted">
              <span>{label}</span>
              <b class="text-right text-fg">{value}</b>
            </div>
          ))}
        </div>

        <h2 class="mt-6 mb-2.5 font-display text-[.8rem] font-semibold tracking-[.12em] text-muted uppercase">
          {t.achievements} · {Object.keys(s.achievements).length}/{ACHIEVEMENTS.length}
        </h2>
        <div class="mb-5 grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-2">
          {ACHIEVEMENTS.map((a) => {
            const earned = Boolean(s.achievements[a.id]);
            return (
              <div key={a.id} class={cx('flex items-center gap-2.5 rounded-[13px] border px-3 py-2.5', earned ? 'border-accent/45 bg-accent/7' : 'border-white/8 bg-white/[.02] opacity-50')}>
                <span class="text-[1.35rem]" aria-hidden="true">{earned ? a.icon : '🔒'}</span>
                <div>
                  <b class="block font-display text-[.78rem]">{a.name[lang]}</b>
                  <small class="mt-0.5 block text-[.68rem] leading-snug text-muted">{a.hint[lang]}</small>
                </div>
              </div>
            );
          })}
        </div>
        <Button wide onClick={() => go({ name: 'settings' })}>⚙️ {t.settings}</Button>
      </Panel>
    </Shell>
  );
}
