import { useEffect, useState } from 'preact/hooks';
import { binOf } from '../../data/cities';
import { itemById } from '../../data/items';
import { useApp } from '../../app/context';
import type { RoundResult } from '../../game/session';
import type { SaveOutcome } from '../../storage';
import { achievementById } from '../../game/achievements';

import { BinChip, Button, Eyebrow, ItemIcon, Panel, Shell, Title, cx } from '../components';
import { shareResult, shareText } from '../share';
import { InstallCard } from './InstallCard';
import { dailyShareText } from '../dailyShare';
import { dailyStreak } from '../../game/streak';
import { nextGoals, type Goal } from '../../game/nextGoal';
import { ITEMS } from '../../data/items';
import { store } from '../../storage';
import { utcDate } from '../../game/random';

function useCountUp(target: number, enabled: boolean): number {
  const [value, setValue] = useState(enabled ? 0 : target);
  useEffect(() => {
    if (!enabled || target === 0) return setValue(target);
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / 900);
      setValue(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, enabled]);
  return value;
}

export function Results({ result, outcome }: { result: RoundResult; outcome: SaveOutcome }) {
  const { player, city, lang, t, go, reducedMotion } = useApp();
  const [shareStatus, setShareStatus] = useState('');
  const [sharing, setSharing] = useState(false);
  const score = useCountUp(result.score, !reducedMotion);
  const practice = result.mode === 'practice';
  const daily = result.mode === 'daily';
  const streak = dailyStreak(player.stats.dailyDates, result.date);
  const goals = nextGoals({
    stats: player.stats, result, progress: store.progress(player, result.city),
    previousBest: outcome.previousBest, newBest: outcome.newBest, totalItems: ITEMS.length, today: utcDate(),
  });

  /** Text, icon and (when it helps) a shortcut for each goal. */
  const describe = (goal: Goal): { icon: string; text: string; action?: () => void } => {
    switch (goal.kind) {
      case 'streakKeep': return { icon: '🔥', text: t.goalStreakKeep(goal.streak), action: () => go({ name: 'game', mode: 'daily', run: Date.now() }) };
      case 'streakNext': return { icon: '🗓️', text: t.goalStreakNext(goal.days, goal.target) };
      case 'beatBest': return { icon: '🎯', text: t.goalBeatBest(goal.points, goal.best), action: () => go({ name: 'game', mode: 'classic', run: Date.now() }) };
      case 'achievement': {
        const a = achievementById(goal.id);
        return { icon: a?.icon ?? '🏅', text: t.goalAchievement(goal.left, goal.id === 'score40' ? 'points' : 'items', a?.name[lang] ?? '') };
      }
      case 'newCity': return { icon: '🗺️', text: t.goalNewCity(goal.left), action: () => go({ name: 'city' }) };
      case 'cards': return { icon: '🃏', text: t.goalCards(goal.left, city.name[lang]), action: () => go({ name: 'az' }) };
    }
  };

  const status = practice ? t.practiceDone : result.won ? t.roundComplete : t.gameOver;
  const title = practice ? t.titlePractice : result.won && result.score >= 25 ? t.titlePro : result.won ? t.titleGood : city.crewSad[lang];
  // One entry per item, most recent choice wins.
  const misses = [...new Map(result.mistakes.map((m) => [m.id, m])).values()];

  async function share() {
    setSharing(true);
    try {
      if (daily) {
        // Wordle-style text: same items for everyone in the city today, so the grid compares directly.
        const text = dailyShareText({ city: city.name[lang], date: result.date, score: result.score, outcomes: result.outcomes, streak: streak.current, lang });
        const how = await shareText(text);
        setShareStatus(how === 'shared' ? t.shared : t.copied);
      } else {
        const how = await shareResult(player, city, result, lang);
        setShareStatus(how === 'shared' ? t.shared : t.downloaded);
      }
    } catch (error) {
      setShareStatus((error as Error)?.name === 'AbortError' ? '' : t.shareFailed);
    } finally {
      setSharing(false);
    }
  }

  return (
    <Shell>
      <Panel class={cx('relative overflow-hidden p-[clamp(22px,5vw,40px)] text-center', outcome.newBest && 'pt-14')}>
        {outcome.newBest && (
          <div class="absolute inset-x-0 top-0 bg-accent p-2 font-display text-[.66rem] font-bold tracking-[.18em] text-on-accent">
            ✦ {result.mode === 'daily' ? t.newDailyBest : t.newBest} ✦
          </div>
        )}
        <Eyebrow>{t.modes[result.mode][0].toUpperCase()} · {city.name[lang].toUpperCase()} · {status}</Eyebrow>
        <Title>{title}</Title>
        <div class="font-display text-[clamp(4rem,18vw,6.5rem)] leading-none font-bold tracking-[-.06em] text-accent tabular-nums">
          {score}
          <small class="mt-1.5 block text-[.66rem] font-semibold tracking-[.18em] text-muted">{t.points.toUpperCase()}</small>
        </div>
        <div class="mt-[18px] mb-5 flex flex-wrap justify-center gap-x-[18px] gap-y-2 text-[.8rem] text-muted">
          <span><b class="text-fg">{result.accuracy}%</b> {t.accuracy}</span>
          <span><b class="text-fg">{result.longestStreak}</b> {t.longestStreak}</span>
          <span><b class="text-fg">{result.correct}</b> {t.sorted}</span>
        </div>

        {daily && streak.current > 0 && (
          <div role="status" class="mb-4 rounded-[14px] border border-accent/45 bg-accent/8 px-3 py-2.5">
            <p class="font-display text-lg font-bold text-accent">🔥 {t.streakDays(streak.current)}{streak.current > 1 && streak.current === streak.best ? ` · ${t.streakRecord}` : ''}</p>
            {streak.freezesUsed > 0 && <p class="mt-0.5 text-[.74rem] text-muted">❄️ {t.streakFreeze}</p>}
          </div>
        )}

        {outcome.newAchievements.length > 0 && (
          <div role="status" class="mb-4 grid justify-items-center gap-2 rounded-[14px] border border-accent/45 bg-accent/8 p-3 text-[.8rem] font-bold text-accent">
            <span>{t.achievementUnlocked}</span>
            <div class="flex flex-wrap justify-center gap-1.5 text-fg">
              {outcome.newAchievements.map((id) => {
                const a = achievementById(id);
                return a ? (
                  <span key={id} class="flex items-center gap-2 rounded-xl border border-accent/45 bg-accent/7 px-2.5 py-1.5">
                    <span aria-hidden="true">{a.icon}</span>
                    <b class="font-display text-[.78rem]">{a.name[lang]}</b>
                  </span>
                ) : null;
              })}
            </div>
          </div>
        )}

        {goals.length > 0 && (
          <section class="mb-4 text-left" aria-labelledby="next-goal">
            <h2 id="next-goal" class="mb-1.5 font-display text-[.78rem] font-semibold tracking-[.12em] text-muted">{t.nextGoal}</h2>
            <ul class="grid gap-1.5">
              {goals.map((goal) => {
                const { icon, text, action } = describe(goal);
                const body = (
                  <>
                    <span aria-hidden="true" class="text-lg">{icon}</span>
                    <span class="flex-1 text-[.88rem] leading-snug">{text}</span>
                    {action && <span aria-hidden="true" class="text-accent">→</span>}
                  </>
                );
                const row = 'flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/[.03] px-3 py-2.5 text-left';
                return (
                  <li key={goal.kind}>
                    {action ? <button class={cx(row, 'transition hover:border-accent/60 hover:bg-accent/8')} onClick={action}>{body}</button> : <div class={row}>{body}</div>}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {!practice && <InstallCard gamesPlayed={player.stats.gamesPlayed} t={t} />}

        <section class="border-t border-white/8 pt-3.5 text-left">
          <h2 class="mb-1.5 font-display text-[.78rem] font-semibold tracking-[.12em] text-muted uppercase">{t.reviewTitle}</h2>
          {misses.length === 0 ? (
            <p class="text-center font-bold text-accent">🎉 {t.cleanSweep}</p>
          ) : (
            <ul class="grid gap-1">
              {misses.map((m) => {
                const item = itemById(m.id);
                return (
                  <li key={m.id} class="grid grid-cols-[36px_1fr] items-start gap-2.5 border-b border-white/8 py-2.5 last:border-b-0">
                    <ItemIcon item={item} class="justify-self-center text-2xl" />
                    <div>
                      <div class="flex flex-wrap items-center justify-between gap-1.5 text-[.88rem]">
                        <b>{item.name[lang]}</b>
                        <BinChip bin={binOf(city, m.bin)} lang={lang} />
                      </div>
                      <small class="mt-1 block text-[.74rem] leading-snug text-muted">
                        {t.youChose} {m.chosen ? binOf(city, m.chosen).short[lang] : t.ground} · {city.verdicts[m.id].tip[lang]}
                      </small>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div class="mt-5 grid grid-cols-2 gap-2 min-[520px]:grid-cols-[1.4fr_1fr_1fr]">
          <Button variant="primary" class="col-span-2 min-[520px]:col-span-1" onClick={() => { go({ name: 'game', mode: result.mode, run: Date.now() }); }}>
            ↻ {t.playAgain}
          </Button>
          <Button disabled={sharing} onClick={share}>↗ {t.share}</Button>
          <Button onClick={() => go({ name: 'menu' })}>{t.menu}</Button>
        </div>
        <div class="mt-2.5 min-h-[18px] text-[.74rem] text-muted" role="status">{shareStatus}</div>
      </Panel>
    </Shell>
  );
}
