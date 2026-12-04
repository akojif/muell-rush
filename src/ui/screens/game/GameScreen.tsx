import { useLayoutEffect, useMemo, useReducer, useRef, useState } from 'preact/hooks';
import type { GameMode } from '../../../data/types';
import { poolFor } from '../../../data/cities';
import { useApp } from '../../../app/context';
import { store } from '../../../storage';
import { GameSession, type RoundResult } from '../../../game/session';
import { seededRandom, utcDate } from '../../../game/random';
import { useExpire } from '../../hooks/useExpire';
import { Kbd, cx } from '../../components';
import { BinRegistry } from './BinRegistry';
import { BinTray } from './BinTray';
import { Countdown, PauseOverlay, ShuffleNotice, ToastBubble } from './BoardOverlays';
import { ComboMeter } from './ComboMeter';
import { gameUiReducer, initialUiState } from './gameUiState';
import { Hud } from './Hud';
import { ReviewSheet } from './ReviewSheet';
import { Tutorial } from './Tutorial';
import { useGameEngine } from './useGameEngine';
import { useGameKeyboard } from './useGameKeyboard';

/** One round. Re-keyed by the router for every new run, so all state here is per-round. */
export function GameScreen({ mode }: { mode: GameMode }) {
  const { player, city, lang, t, go, refresh, reducedMotion } = useApp();
  const practice = mode === 'practice';

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const registry = useMemo(() => new BinRegistry(), []);
  const date = useMemo(() => utcDate(), []);
  const session = useMemo(() => new GameSession({ mode, city: city.id, pool: poolFor(city, date), date }), [mode, city, date]);
  // Daily rounds shuffle bins identically for everyone in the same city.
  const shuffleRng = useMemo(() => (mode === 'daily' ? seededRandom(`${city.id}:${date}:bins`) : Math.random), [mode, city, date]);
  // Brand-new players get a short how-to before their very first round.
  const [tutorial, setTutorial] = useState(() => !player.settings.tutorialDone && player.stats.gamesPlayed === 0);
  const [ui, dispatch] = useReducer(gameUiReducer, city.bins.map((b) => b.kind), initialUiState);

  const controls = useGameEngine({
    canvasRef, boardRef, session, city, lang, t, registry, shuffleRng, dispatch, reducedMotion,
    sound: player.settings.sound,
    vibration: player.settings.vibration,
    order: ui.order,
    autoStart: !tutorial,
    onFinish: (result: RoundResult) => {
      const outcome = store.saveResult(result);
      refresh();
      go({ name: 'results', result, outcome });
    },
  });
  useGameKeyboard(session, controls, ui.order);

  useExpire(ui.toast?.id, 1400, (id) => dispatch({ type: 'expire', key: 'toast', id }));
  useExpire(ui.flash?.id, 1300, (id) => dispatch({ type: 'expire', key: 'flash', id }));
  useExpire(ui.shuffleId, 1900, (id) => dispatch({ type: 'expire', key: 'shuffle', id }));
  useLayoutEffect(() => {
    if (!reducedMotion) registry.play();
  }, [ui.order, registry, reducedMotion]);

  const startAfterTutorial = () => {
    setTutorial(false);
    store.updateSettings({ tutorialDone: true });
    refresh();
    controls.begin();
  };

  const quit = () => (practice ? controls.end() : go({ name: 'menu' }));
  const cleanStreak = (ui.hud?.cleanStreak ?? 0) > 0;

  return (
    <div
      data-mode={mode}
      class={cx(
        'mx-auto flex h-dvh w-full max-w-[1000px] flex-col gap-2 overflow-hidden select-none [-webkit-touch-callout:none]',
        'pt-[calc(8px+env(safe-area-inset-top))] pr-[calc(10px+env(safe-area-inset-right))] pb-[calc(8px+env(safe-area-inset-bottom))] pl-[calc(10px+env(safe-area-inset-left))]',
        'landscape-short:grid landscape-short:max-w-none landscape-short:grid-cols-[minmax(0,1fr)_min(36vw,280px)] landscape-short:gap-1.5',
        practice ? 'landscape-short:grid-rows-[auto_minmax(0,1fr)]' : 'landscape-short:grid-rows-[auto_auto_minmax(0,1fr)]',
      )}
    >
      <Hud hud={ui.hud} practice={practice} t={t} onPause={controls.pause} onDone={quit} />
      {!practice && <ComboMeter hud={ui.hud} city={city} t={t} />}

      <div class="flex min-h-0 flex-1">
        <div
          ref={boardRef}
          class={cx(
            'relative min-h-0 flex-1 overflow-hidden rounded-[20px] border bg-[#10243d] transition',
            cleanStreak ? 'border-accent shadow-[0_0_26px] shadow-accent/40' : 'border-line',
          )}
        >
          <canvas ref={canvasRef} aria-label={t.boardLabel} class="absolute inset-0 block size-full touch-none" />
          {tutorial && <Tutorial city={city} lang={lang} t={t} practice={practice} onStart={startAfterTutorial} />}
          {ui.countdown !== null && <Countdown value={ui.countdown} />}
          {ui.toast && <ToastBubble toast={ui.toast} />}
          {ui.shuffleId !== null && <ShuffleNotice text={t.binsMoved} />}
          {ui.review && <ReviewSheet review={ui.review} onNext={controls.next} />}
          {ui.paused && <PauseOverlay t={t} onResume={controls.resume} onQuit={quit} />}
        </div>
      </div>

      <BinTray city={city} lang={lang} ui={ui} registry={registry} onSort={controls.sort} />

      <div class="flex flex-wrap justify-between gap-x-3 gap-y-1 px-1 text-[.7rem] text-muted compact:justify-center landscape-short:hidden portrait-short:hidden">
        <span>{t.hintTap}</span>
        {!practice && <span class="compact:hidden">{t.powerUpHint} {city.powerUps.slow.emoji} {city.powerUps.life.emoji} {city.powerUps.helper.emoji}</span>}
        <span class="touch:hidden compact:hidden">{t.hintKeys} <Kbd>1</Kbd>–<Kbd>{ui.order.length}</Kbd></span>
      </div>
    </div>
  );
}
