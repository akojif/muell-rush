import { useState } from 'preact/hooks';
import type { CityId } from '../../data/types';
import { CITIES, CITY_IDS } from '../../data/cities';
import { useApp } from '../../app/context';
import { store } from '../../storage';
import { Pill, PillRow, SubPage, cx } from '../components';

export function Leaderboard() {
  const { player, city, lang, t } = useApp();
  const [tab, setTab] = useState<CityId>(city.id);
  const rows = store.leaderboard(tab);
  return (
    <SubPage eyebrow={t.localDevice} title={t.leaderboard}>
      <PillRow role="tablist">
        {CITY_IDS.map((id) => (
          <Pill key={id} role="tab" ariaSelected={id === tab} active={id === tab} color={CITIES[id].accent} onClick={() => setTab(id)}>
            {CITIES[id].name[lang]}
          </Pill>
        ))}
      </PillRow>
      <ol class="mt-2">
        {rows.length === 0 && <li class="p-6 text-center text-muted">{t.noScores}</li>}
        {rows.map((entry, index) => {
          const you = entry.playerId === player.id;
          return (
            <li
              key={`${entry.playerId}-${entry.date}`}
              class={cx(
                'grid grid-cols-[34px_30px_minmax(0,1fr)_auto_44px_52px] items-center gap-2 px-2 py-3',
                you ? 'rounded-[10px] bg-accent/9' : 'border-b border-white/8',
              )}
            >
              <span class="font-display text-[.78rem] font-semibold text-muted">{index < 3 ? ['🥇', '🥈', '🥉'][index] : String(index + 1).padStart(2, '0')}</span>
              <span class="text-xl" aria-hidden="true">{entry.avatar}</span>
              <span class="truncate text-[.88rem] font-semibold">
                {entry.name}
                {you && <small class="ml-1.5 text-[.58rem] tracking-widest text-accent">{t.you}</small>}
              </span>
              <small class="text-[.58rem] tracking-wider text-muted">{entry.mode === 'daily' ? t.daily : t.classic}</small>
              <b class="text-right font-display text-[1.05rem]">{entry.score}</b>
              <time class="text-right text-[.7rem] text-muted">
                {new Date(entry.date).toLocaleDateString(lang === 'de' ? 'de-AT' : 'en-GB', { month: 'short', day: 'numeric' })}
              </time>
            </li>
          );
        })}
      </ol>
    </SubPage>
  );
}
