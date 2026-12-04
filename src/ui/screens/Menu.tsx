import type { GameMode } from '../../data/types';
import { ITEMS } from '../../data/items';
import { useApp } from '../../app/context';
import { store } from '../../storage';
import { utcDate } from '../../game/random';
import { dailyStreak } from '../../game/streak';

import { Eyebrow, Panel, Shell, Skyline, Title, cx } from '../components';

const MODE_ICONS: Record<GameMode, string> = { classic: '⏱️', practice: '🎓', daily: '📅' };

export function Menu() {
  const { player, city, lang, t, go } = useApp();
  const progress = store.progress(player, city.id);
  const today = utcDate();
  const streak = dailyStreak(player.stats.dailyDates, today);
  const fact = city.facts[Math.floor(Date.now() / 86_400_000) % city.facts.length];
  const start = (mode: GameMode) => {
    go({ name: 'game', mode, run: Date.now() });
  };
  const links: [string, string, () => void][] = [
    ['🃏', t.collection, () => go({ name: 'az' })],
    ['🏆', t.leaderboard, () => go({ name: 'leaderboard' })],
    ['🗺️', t.changeCity, () => go({ name: 'city' })],
    ['⚙️', t.settings, () => go({ name: 'settings' })],
    ['👥', t.switchPlayer, () => go({ name: 'players' })],
  ];

  return (
    <Shell wide>
      <div class="grid gap-3.5 min-[860px]:grid-cols-[1.25fr_.75fr]">
        <Panel class="relative overflow-hidden p-[clamp(22px,5vw,44px)] pb-[clamp(70px,12vw,120px)]">
          <Skyline city={city.id} class="pointer-events-none absolute inset-x-0 bottom-0 h-[clamp(70px,14vw,130px)] w-full opacity-30" />
          <div class="relative">
            <Eyebrow>{city.tagline[lang].toUpperCase()}</Eyebrow>
            <Title display>
              {t.ready}
              <br />
              <span class="text-accent">{player.name}?</span>
            </Title>
            <p class="mb-6 text-soft">{t.oneMinute(city.bins.length)}</p>
            <div class="grid gap-2.5">
              {(['classic', 'practice', 'daily'] as const).map((mode) => {
                const [name, desc] = t.modes[mode];
                const streakNote = streak.current > 0 ? `🔥 ${t.streakDays(streak.current)} · ${streak.playedToday ? t.streakDone : t.streakKeep}` : t.streakStart;
                const extra = mode === 'daily' ? ` · ${t.bestToday} ${progress.dailyBest[today] ?? 0}` : '';
                return (
                  <button
                    key={mode}
                    onClick={() => start(mode)}
                    class={cx(
                      'grid min-h-[68px] w-full grid-cols-[44px_1fr_20px] items-center gap-3 rounded-2xl border bg-[#0b1a2d]/80 px-4 py-3 text-left transition',
                      'hover:-translate-y-0.5 hover:border-accent hover:bg-accent/10',
                      mode === 'classic' || (mode === 'daily' && streak.atRisk) ? 'border-accent/55' : 'border-[#415672]',
                    )}
                  >
                    <span class="grid size-11 place-items-center rounded-xl bg-white/5 text-[1.35rem]" aria-hidden="true">{MODE_ICONS[mode]}</span>
                    <span>
                      <span class="block font-display text-[.98rem] font-bold">{name}</span>
                      <small class="mt-0.5 block text-[.74rem] leading-snug text-muted">{desc}{extra}</small>
                      {mode === 'daily' && <small class={cx('mt-1 block text-[.74rem] font-semibold', streak.atRisk ? 'text-accent' : 'text-soft')}>{streakNote}</small>}
                    </span>
                    <b class="text-lg text-accent" aria-hidden="true">→</b>
                  </button>
                );
              })}
            </div>
          </div>
        </Panel>

        <aside class="grid content-start gap-3.5">
          <Panel class="grid grid-cols-[64px_1fr] items-center gap-x-3.5 gap-y-2 p-[18px]">
            <div class="grid size-[62px] place-items-center rounded-[20px] border border-accent/40 bg-accent/12 text-[2.1rem]">{player.avatar}</div>
            <div>
              <Eyebrow>{t.yourBest} · {city.name[lang].toUpperCase()}</Eyebrow>
              <strong class="block font-display text-[2.4rem] leading-tight">{progress.bestScore}</strong>
              <span class="text-[.78rem] text-muted">{t.points}</span>
            </div>
            <div class="col-span-full mt-1 h-1.5 overflow-hidden rounded-full bg-white/8" aria-label={t.azCount(progress.collection.length, ITEMS.length)}>
              <span class="block h-full rounded-full bg-linear-to-r from-ok to-accent" style={{ width: `${(progress.collection.length / ITEMS.length) * 100}%` }} />
            </div>
            <small class="col-span-full text-[.78rem] text-muted">{t.azCount(progress.collection.length, ITEMS.length)}</small>
          </Panel>

          <Panel as="nav" class="px-4 py-1">
            {links.map(([icon, label, onClick]) => (
              <button key={label} onClick={onClick} class="group grid min-h-[50px] w-full grid-cols-[30px_1fr_16px] items-center border-b border-white/8 text-left text-[.9rem] last:border-b-0">
                <span aria-hidden="true">{icon}</span>
                <span class="group-hover:text-accent">{label}</span>
                <b class="text-muted">→</b>
              </button>
            ))}
          </Panel>

          {fact && (
            <Panel class="px-[18px] py-4">
              <Eyebrow>💡 {t.didYouKnow}</Eyebrow>
              <p class="mt-1.5 text-[.86rem] leading-relaxed text-soft">{fact[lang]}</p>
            </Panel>
          )}
        </aside>
      </div>
    </Shell>
  );
}
