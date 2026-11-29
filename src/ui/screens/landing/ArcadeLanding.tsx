import { useEffect, useRef, useState } from 'preact/hooks';
import type { CityId } from '../../../data/types';
import { CITIES } from '../../../data/cities';
import { isMusicPlaying, play, startMusic, stopMusic } from '../../../game/audio';
import { cx } from '../../components';
import { AttractScreen } from './AttractScreen';
import { CitySelect } from './CitySelect';
import { COPY } from './copy';
import { RetroBackdrop } from './RetroBackdrop';
import { SortingToy } from './SortingToy';
import { arcadeScore } from './arcadeData';
import type { LandingProps } from './types';

type Stage = 'attract' | 'select' | 'launch';
const LAUNCH_MS = 650;

/**
 * The title screen, arcade style: attract mode → city select → launch flash.
 * Returning players skip the city select and continue straight to the menu.
 */
export function ArcadeLanding({ lang, onLang, player, hiScore, reducedMotion, onStart }: LandingProps) {
  const [stage, setStage] = useState<Stage>('attract');
  const [city, setCity] = useState<CityId>(player?.city ?? 'wien');
  const [caught, setCaught] = useState(0);
  const [combo, setCombo] = useState(0);
  const [music, setMusic] = useState(isMusicPlaying);
  const launchCity = useRef<CityId | undefined>(undefined);

  // City colour follows the highlighted card, so the whole screen re-tints.
  useEffect(() => {
    document.documentElement.style.setProperty('--accent', CITIES[city].accent);
  }, [city]);

  // Never leave the soundtrack running when the title screen goes away.
  useEffect(() => () => stopMusic(), []);

  const launch = (picked?: CityId) => {
    play('confirm');
    launchCity.current = picked;
    if (reducedMotion) return onStart(picked);
    setStage('launch');
    setTimeout(() => onStart(launchCity.current), LAUNCH_MS);
  };

  const start = () => {
    play('coin');
    if (player) launch();
    else setStage('select');
  };

  const select = (id: CityId) => {
    if (id !== city) play('select');
    setCity(id);
  };

  const toggleMusic = () => {
    if (music) stopMusic();
    else startMusic();
    setMusic(!music);
  };

  // Keyboard: Enter/Space start, ←/→ choose, Esc back.
  const live = useRef({ stage, city, start, launch, select });
  live.current = { stage, city, start, launch, select };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = live.current;
      if (e.key === 'Enter' || e.key === ' ') {
        if (s.stage === 'attract') s.start();
        else if (s.stage === 'select') s.launch(s.city);
        else return;
      } else if (s.stage === 'select' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const ids = Object.keys(CITIES) as CityId[];
        const i = ids.indexOf(s.city);
        s.select(ids[(i + (e.key === 'ArrowRight' ? 1 : -1) + ids.length) % ids.length] as CityId);
      } else if (s.stage === 'select' && e.key === 'Escape') {
        setStage('attract');
      } else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const onCatch = (count: number) => {
    setCaught((n) => n + 1);
    setCombo(count);
    play(count > 1 && count % 5 === 0 ? 'streak' : 'pop');
  };

  const credits = Math.min(99, caught);

  return (
    <div class="relative flex min-h-dvh flex-col overflow-hidden bg-[#050a18] px-[calc(16px+env(safe-area-inset-left))] pt-[calc(10px+env(safe-area-inset-top))] pb-[calc(10px+env(safe-area-inset-bottom))] text-fg select-none">
      <RetroBackdrop reducedMotion={reducedMotion} />
      {stage === 'attract' && <SortingToy lang={lang} reducedMotion={reducedMotion} onCatch={onCatch} />}

      {/* Arcade header: P1 / HI score / controls */}
      <header class="relative z-30 mx-auto grid w-full max-w-[1040px] grid-cols-[1fr_auto_1fr] items-start gap-2 font-pixel text-[8px] sm:text-[10px]">
        <div class="leading-relaxed">
          <p class="text-[#ff3b8d]">{player ? `${player.avatar} ${player.name.toUpperCase().slice(0, 10)}` : '1UP'}</p>
          <p class="text-fg">{arcadeScore(player?.best ?? caught)}</p>
        </div>
        <div class="text-center leading-relaxed">
          <p class="text-accent">{COPY.hi[lang]}-SCORE</p>
          <p class="text-fg">{arcadeScore(Math.max(hiScore, caught))}</p>
        </div>
        <div class="flex items-start justify-end gap-1.5">
          <button
            onClick={toggleMusic}
            aria-pressed={music}
            class={cx('rounded-md border-2 px-2 py-1.5 transition', music ? 'border-accent bg-accent text-[#0b0f24]' : 'border-white/30 text-[#c9b8ff] hover:border-white/60')}
          >
            ♪ {COPY.music[lang]}
          </button>
          <button
            onClick={() => onLang(lang === 'de' ? 'en' : 'de')}
            aria-label="Language"
            class="rounded-md border-2 border-white/30 px-2 py-1.5 text-[#c9b8ff] hover:border-white/60"
          >
            {lang === 'de' ? 'EN' : 'DE'}
          </button>
        </div>
      </header>

      {stage === 'select' ? (
        <CitySelect lang={lang} selected={city} onSelect={select} onConfirm={() => launch(city)} onBack={() => setStage('attract')} />
      ) : (
        <AttractScreen lang={lang} player={player} caught={caught} combo={combo} reducedMotion={reducedMotion} onStart={start} />
      )}

      <p class="relative z-30 mt-2 text-center font-pixel text-[8px] text-[#8a8fb8]">
        {COPY.credit[lang]} {String(credits).padStart(2, '0')} · © 2026 MÜLL RUSH
      </p>

      {/* Launch: white flash + GET READY */}
      {stage === 'launch' && (
        <div class="absolute inset-0 z-50 grid place-items-center">
          <div class="absolute inset-0 animate-flash bg-white" />
          <p class="relative animate-drop-in font-pixel text-xl text-accent [text-shadow:0_0_20px_currentColor,4px_4px_0_#ff3b8d]">{COPY.getReady[lang]}</p>
        </div>
      )}
    </div>
  );
}
