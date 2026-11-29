import { useEffect, useMemo, useRef, type Dispatch } from 'preact/hooks';
import type { City, Lang, StreamKind } from '../../../data/types';
import { binOf } from '../../../data/cities';
import { itemArt } from '../../../data/itemArt';
import { itemById } from '../../../data/items';
import type { Strings } from '../../../app/i18n';
import { CLEAN_STREAK_SECONDS, type GameSession, type Resolution, type RoundResult } from '../../../game/session';
import { GameEngine, type EngineTheme } from '../../../game/engine';
import { play, vibrate } from '../../../game/audio';
import type { Rng } from '../../../game/random';
import { shuffle } from '../../../game/random';
import { useLatest } from '../../hooks/useLatest';
import type { BinRegistry } from './BinRegistry';
import { nextBinOrder, uid, type GameUiAction } from './gameUiState';

export interface GameControls {
  sort(kind: StreamKind): void;
  pause(): void;
  resume(): void;
  togglePause(): void;
  next(): void;
  end(): void;
  /** Start the countdown when the round was created with `autoStart: false`. */
  begin(): void;
}

interface Options {
  canvasRef: { current: HTMLCanvasElement | null };
  boardRef: { current: HTMLElement | null };
  session: GameSession;
  city: City;
  lang: Lang;
  t: Strings;
  sound: boolean;
  vibration: boolean;
  reducedMotion: boolean;
  registry: BinRegistry;
  shuffleRng: Rng;
  order: StreamKind[];
  dispatch: Dispatch<GameUiAction>;
  /** Start the countdown right away (false while the first-round tutorial is open). */
  autoStart: boolean;
  onFinish(result: RoundResult): void;
}

const SHAKE: Keyframe[] = [
  { transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' },
  { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' },
];

/**
 * Creates the engine for one round and translates its events into UI state
 * and feedback (sound, haptics, toasts, animations). Returns stable controls.
 */
export function useGameEngine(options: Options): GameControls {
  // Engine callbacks outlive renders; read props through a ref so they are never stale.
  const live = useLatest(options);
  const engineRef = useRef<GameEngine | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    const { canvasRef, session, city, lang, reducedMotion, registry } = live.current;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const practice = session.state.mode === 'practice';
    let lastSecond = Infinity;

    const toast = (text: string, good: boolean) => live.current.dispatch({ type: 'toast', toast: { id: uid(), text, good } });

    const onCorrect = (r: Resolution) => {
      const { sound, vibration, lang: l, t } = live.current;
      const streakStarted = !r.helper && session.state.cleanStreakLeft === CLEAN_STREAK_SECONDS;
      play(streakStarted ? 'streak' : 'good', sound);
      vibrate(12, vibration);
      if (!reducedMotion) registry.bounce(r.item.bin);
      if (r.helper) toast(`${city.powerUps.helper.emoji} ${city.powerUps.helper.name[l]}!`, true);
      else if (streakStarted) toast(t.cleanStreakToast, true);
      else if (r.quick) toast(t.quick, true);
      else toast(`+${r.points}`, true);
    };

    const onWrong = (r: Resolution) => {
      const { sound, vibration, lang: l, dispatch, boardRef } = live.current;
      play('bad', sound);
      vibrate([40, 30, 60], vibration);
      dispatch({ type: 'flash', flash: { id: uid(), correct: r.item.bin, wrong: r.chosen } });
      if (!practice) toast(`${itemById(r.item.id).name[l]} → ${binOf(city, r.item.bin).short[l]}`, false);
      if (!reducedMotion) boardRef.current?.animate?.(SHAKE, { duration: 280 });
    };

    const theme: EngineTheme = {
      city: city.id,
      accent: city.accent,
      reducedMotion,
      itemEmoji: (id) => itemById(id).emoji,
      itemArt,
      itemLabel: (id) => itemById(id).name[lang],
      binColor: (kind) => binOf(city, kind).color,
      powerUpEmoji: (kind) => city.powerUps[kind].emoji,
      powerUpLabel: (kind) => city.powerUps[kind].name[lang],
      helperLabel: city.powerUps.helper.name[lang].toUpperCase(),
    };

    const engine = new GameEngine({
      canvas,
      session,
      theme,
      targets: registry,
      events: {
        onResolution(r) {
          if (r.correct) onCorrect(r);
          else onWrong(r);
          if (practice) live.current.dispatch({ type: 'review', review: r });
        },
        onPowerUp(kind) {
          const { sound, vibration, lang: l } = live.current;
          play('power', sound);
          vibrate(20, vibration);
          const p = city.powerUps[kind];
          toast(`${p.emoji} ${p.name[l]} · ${p.effect[l]}`, true);
        },
        onShuffle() {
          const { order, shuffleRng, dispatch } = live.current;
          registry.capture();
          dispatch({ type: 'shuffle', order: nextBinOrder(order, (list) => shuffle(list, shuffleRng)), id: uid() });
        },
        onHud(hud) {
          if (hud.seconds !== lastSecond) {
            const ticking = !practice && lastSecond !== Infinity && hud.seconds > 0 && hud.seconds <= 10;
            if (ticking) play('tick', live.current.sound);
            lastSecond = hud.seconds;
          }
          live.current.dispatch({ type: 'hud', hud });
        },
        onCountdown(value) {
          live.current.dispatch({ type: 'countdown', value });
          play(value === null ? 'start' : 'countdown', live.current.sound);
        },
        onHover: (kind) => live.current.dispatch({ type: 'hover', kind }),
        onPauseChange: (paused) => live.current.dispatch({ type: 'paused', paused }),
        onFinish: (result) => {
          if (!practice) play(result.won ? 'win' : 'gameover', live.current.sound);
          live.current.onFinish(result);
        },
      },
    });
    engineRef.current = engine;
    startedRef.current = false;
    if (live.current.autoStart) {
      startedRef.current = true;
      engine.start();
    }
    // Dev-only hook so browser tests can find falling items; stripped from production builds.
    if (import.meta.env.DEV) (globalThis as { __muellRush?: GameSession }).__muellRush = session;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // One engine per mounted round; GameScreen is re-keyed for every new run.
  }, [live]);

  return useMemo<GameControls>(() => {
    const engine = () => engineRef.current;
    return {
      sort: (kind) => engine()?.sort(kind),
      pause: () => engine()?.pause(),
      resume: () => engine()?.resume(),
      togglePause: () => (engine()?.isPaused ? engine()?.resume() : engine()?.pause()),
      next: () => {
        live.current.dispatch({ type: 'review', review: null });
        engine()?.next();
      },
      end: () => engine()?.end(),
      begin: () => {
        if (startedRef.current) return;
        startedRef.current = true;
        engine()?.start();
      },
    };
  }, [live]);
}
