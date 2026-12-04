import { useEffect, useRef, useState } from 'preact/hooks';
import type { CityId } from '../../../data/types';
import { CITIES, CITY_IDS } from '../../../data/cities';
import { isMusicPlaying, play, startMusic, stopMusic } from '../../../game/audio';
import { cx } from '../../components';
import { COPY } from './copy';
import { CitySelect } from './CitySelect';
import { RetroBackdrop } from './RetroBackdrop';
import { trackScreen } from '../../../analytics';
import { xmasActive } from '../../../data/seasonal';
import { utcDate } from '../../../game/random';
import type { LandingProps } from './types';

type Stage = 'home' | 'select';

/**
 * Title screen. Home: one message and one START button. New players then pick
 * their city on the arcade city select; returning players continue to the menu.
 */
export function Landing({ lang, onLang, player, reducedMotion, onStart }: LandingProps) {
  const [stage, setStage] = useState<Stage>('home');
  const xmas = xmasActive(utcDate());
  const [city, setCity] = useState<CityId>(player?.city ?? 'wien');
  const [music, setMusic] = useState(isMusicPlaying);

  useEffect(() => trackScreen(stage === 'select' ? 'select' : 'home'), [stage]);

  // While browsing cities the whole page takes on the highlighted city's colour.
  useEffect(() => {
    if (stage === 'select') document.documentElement.style.setProperty('--accent', CITIES[city].accent);
  }, [stage, city]);

  // Never leave the soundtrack running when the title screen goes away.
  useEffect(() => () => stopMusic(), []);

  const toggleMusic = () => {
    if (music) stopMusic();
    else startMusic();
    setMusic(!music);
  };

  const start = () => {
    play(player ? 'confirm' : 'coin');
    if (player) onStart();
    else setStage('select');
  };

  const select = (id: CityId) => {
    if (id !== city) play('select');
    setCity(id);
  };

  const confirm = (id: CityId) => {
    play('confirm');
    onStart(id);
  };

  // Keyboard: Enter/Space start or confirm, ←/→ choose, Esc back.
  const live = useRef({ stage, city, start, select, confirm });
  live.current = { stage, city, start, select, confirm };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = live.current;
      if (e.target instanceof HTMLButtonElement && (e.key === 'Enter' || e.key === ' ')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        if (s.stage === 'home') s.start();
        else s.confirm(s.city);
      } else if (s.stage === 'select' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const i = CITY_IDS.indexOf(s.city);
        s.select(CITY_IDS[(i + (e.key === 'ArrowRight' ? 1 : -1) + CITY_IDS.length) % CITY_IDS.length] as CityId);
      } else if (s.stage === 'select' && e.key === 'Escape') {
        setStage('home');
      } else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div class="relative flex min-h-dvh flex-col overflow-hidden bg-[#050a18] px-[calc(16px+env(safe-area-inset-left))] pt-[calc(12px+env(safe-area-inset-top))] pb-[calc(16px+env(safe-area-inset-bottom))] text-fg">
      <RetroBackdrop reducedMotion={reducedMotion} snow={xmas} />

      <header class="relative z-30 mx-auto flex w-full max-w-[1040px] justify-end gap-2 text-xs font-semibold">
        <button
          onClick={toggleMusic}
          aria-pressed={music}
          class={cx('min-h-9 rounded-full border px-3 transition', music ? 'border-accent bg-accent/15 text-accent' : 'border-white/20 text-muted hover:border-white/50')}
        >
          ♪ {COPY.music[lang]}
        </button>
        <button
          onClick={() => onLang(lang === 'de' ? 'en' : 'de')}
          aria-label="Language"
          class="min-h-9 rounded-full border border-white/20 px-3 text-muted hover:border-white/50"
        >
          {lang === 'de' ? 'EN' : 'DE'}
        </button>
      </header>

      {stage === 'select' ? (
        <CitySelect lang={lang} selected={city} onSelect={select} onConfirm={() => confirm(city)} onBack={() => setStage('home')} />
      ) : (
        <main class="relative z-10 mx-auto flex w-full max-w-[640px] flex-1 flex-col items-center justify-center gap-7 py-6 text-center portrait-short:gap-4 portrait-short:py-3">
          <h1 class="font-pixel text-[clamp(2.4rem,12vw,4.8rem)] leading-[1.05] portrait-short:text-[2.1rem]" aria-label="Müll Rush">
            <span class={cx('block text-accent [text-shadow:0_0_18px_color-mix(in_srgb,var(--accent)_55%,transparent),4px_4px_0_#ff3b8d]', !reducedMotion && 'animate-drop-in')}>MÜLL</span>
            <span class={cx('block [text-shadow:4px_4px_0_#3b6bff]', !reducedMotion && 'animate-drop-in [animation-delay:120ms]')}>RUSH</span>
          </h1>

          <div class="max-w-[30rem]">
            <p class="font-display text-[clamp(1.25rem,5.2vw,1.75rem)] font-bold leading-tight">
              {COPY.headline[lang]} <span class="text-accent">{COPY.headlineAccent[lang]}</span>
            </p>
            <p class="mt-3 text-[15px] leading-relaxed text-balance text-muted portrait-short:mt-2 portrait-short:text-sm">{COPY.sub[lang]}</p>
            {xmas && <p class="mt-3 inline-block rounded-full border border-white/15 bg-[#0b1230]/80 px-3 py-1 text-xs font-semibold text-fg">{COPY.xmas[lang]}</p>}
          </div>

          {player ? (
            <ContinueButton player={player} lang={lang} onClick={start} />
          ) : (
            <div class="flex flex-col items-center gap-5">
              <p class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-lg bg-[#07091a]/80 px-4 py-2.5 font-pixel text-[10px] tracking-widest sm:text-xs">
                {CITY_IDS.map((id) => (
                  <span key={id} style={{ color: CITIES[id].accent }}>● {CITIES[id].name[lang].toUpperCase()}</span>
                ))}
              </p>
              <button
                onClick={start}
                class="rounded-xl border-4 border-accent bg-[#0b0f24] px-8 py-4 font-pixel text-sm text-accent shadow-[0_0_24px_color-mix(in_srgb,var(--accent)_35%,transparent)] transition hover:scale-105 active:scale-95 sm:text-base"
              >
                {COPY.pressStart[lang]}
              </button>
            </div>
          )}

        </main>
      )}

      {stage === 'home' && <p class="relative z-10 text-center text-xs text-muted">{COPY.free[lang]}</p>}
    </div>
  );
}

function ContinueButton({ player, lang, onClick }: { player: NonNullable<LandingProps['player']>; lang: LandingProps['lang']; onClick(): void }) {
  const city = CITIES[player.city];
  return (
    <button
      onClick={onClick}
      class="flex w-full max-w-[22rem] items-center gap-3 rounded-2xl bg-accent px-5 py-4 text-left text-[#0b0f24] shadow-[0_10px_30px_-10px_var(--accent)] transition hover:brightness-110 active:scale-[.98]"
    >
      <span class="text-3xl">{player.avatar}</span>
      <span class="flex-1">
        <span class="block text-lg font-bold leading-tight">{COPY.continueAs[lang]} {player.name}</span>
        <span class="block text-sm font-medium opacity-75">
          {player.streak.atRisk ? `🔥 ${player.streak.current} · ${COPY.streakKeep[lang]}` : `${city.name[lang]}${player.best > 0 ? ` · ${COPY.best[lang]} ${player.best}` : ''}`}
        </span>
      </span>
      {player.streak.current > 0 && !player.streak.atRisk && (
        <span class="rounded-full bg-[#0b0f24]/15 px-2 py-0.5 text-sm font-bold" aria-label={`Streak ${player.streak.current}`}>🔥 {player.streak.current}</span>
      )}
      <span class="text-xl" aria-hidden="true">▶</span>
    </button>
  );
}
