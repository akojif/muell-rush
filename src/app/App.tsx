import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { CityId, Lang } from '../data/types';
import { cityById } from '../data/cities';
import { defaultLanguage, store } from '../storage';
import { usePrefersReducedMotion } from '../ui/hooks/usePrefersReducedMotion';
import { AppContext, type AppContextValue, type Screen } from './context';
import { strings } from './i18n';
import { ArcadeLanding } from '../ui/screens/landing/ArcadeLanding';
import { CityPicker } from '../ui/screens/CityPicker';
import { ProfileForm } from '../ui/screens/ProfileForm';
import { Menu } from '../ui/screens/Menu';
import { GameScreen } from '../ui/screens/game/GameScreen';
import { Results } from '../ui/screens/Results';
import { SortingAZ } from '../ui/screens/SortingAZ';
import { Leaderboard } from '../ui/screens/Leaderboard';
import { Profile } from '../ui/screens/Profile';
import { Settings } from '../ui/screens/Settings';
import { Players } from '../ui/screens/Players';

const ONBOARDING = new Set<Screen['name']>(['landing', 'onboard-city', 'onboard-profile', 'new-player']);

export function App() {
  const [player, setPlayer] = useState(() => store.activePlayer());
  // Every launch opens on the arcade title screen, like a real cabinet.
  const [screen, setScreen] = useState<Screen>({ name: 'landing' });
  // Choices made during onboarding, before a player exists.
  const [draftCity, setDraftCity] = useState<CityId>('wien');
  const [draftLang, setDraftLang] = useState<Lang>(defaultLanguage);
  const systemReducedMotion = usePrefersReducedMotion();

  const refresh = useCallback(() => {
    const active = store.activePlayer();
    // A new object so Preact re-renders even though storage mutates in place.
    setPlayer(active ? { ...active, settings: { ...active.settings }, stats: { ...active.stats } } : null);
  }, []);

  const go = useCallback((next: Screen) => {
    setScreen(next);
    if (next.name !== 'game') globalThis.scrollTo?.({ top: 0 });
  }, []);

  const lang = player?.settings.language ?? draftLang;
  const reducedMotion = systemReducedMotion || Boolean(player?.settings.reducedMotion);
  const city = cityById(player?.settings.city ?? draftCity);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dataset.reducedMotion = String(reducedMotion);
    root.style.setProperty('--accent', city.accent);
    // The title screen re-tints the page while browsing cities; restore on every screen change.
  }, [lang, reducedMotion, city, screen.name]);

  const ctx = useMemo<AppContextValue | null>(
    () => (player ? { player, city, lang, t: strings(lang), go, refresh, reducedMotion } : null),
    [player, city, lang, go, refresh, reducedMotion],
  );

  const setLang = (next: Lang) => {
    if (player) {
      store.updateSettings({ language: next });
      refresh();
    } else setDraftLang(next);
  };

  const body = !ctx || ONBOARDING.has(screen.name) ? renderOnboarding() : renderSignedIn(ctx);
  return ctx ? <AppContext.Provider value={ctx}>{body}</AppContext.Provider> : body;

  // ── Onboarding: landing → city → profile (also "add player") ────────────
  function renderOnboarding() {
    if (screen.name === 'onboard-profile' || screen.name === 'new-player') {
      const adding = screen.name === 'new-player' && !!ctx;
      return (
        <ProfileForm
          lang={lang}
          city={adding ? city.id : draftCity}
          adding={adding}
          onBack={() => go({ name: adding ? 'players' : 'landing' })}
          onCreate={(name, avatar) => {
            store.createPlayer(name, avatar, { city: adding ? city.id : draftCity, language: lang });
            refresh();
            go({ name: 'menu' });
          }}
        />
      );
    }
    if (screen.name === 'onboard-city' || (!ctx && screen.name !== 'landing')) {
      return (
        <CityPicker
          lang={lang}
          selected={draftCity}
          onLang={setLang}
          onBack={() => go({ name: 'landing' })}
          onPick={(id) => {
            setDraftCity(id);
            go({ name: 'onboard-profile' });
          }}
        />
      );
    }
    const hiScore = Math.max(0, ...store.leaderboard().map((entry) => entry.score));
    return (
      <ArcadeLanding
        lang={lang}
        onLang={setLang}
        reducedMotion={reducedMotion}
        hiScore={hiScore}
        player={player ? { name: player.name, avatar: player.avatar, city: player.settings.city, best: store.progress(player, player.settings.city).bestScore } : null}
        onStart={(picked) => {
          if (ctx) return go({ name: 'menu' });
          if (picked) {
            setDraftCity(picked);
            return go({ name: 'onboard-profile' });
          }
          go({ name: 'onboard-city' });
        }}
      />
    );
  }

  function renderSignedIn(app: AppContextValue) {
    switch (screen.name) {
      case 'game': return <GameScreen key={screen.run} mode={screen.mode} />;
      case 'results': return <Results result={screen.result} outcome={screen.outcome} />;
      case 'az': return <SortingAZ />;
      case 'leaderboard': return <Leaderboard />;
      case 'profile': return <Profile />;
      case 'settings': return <Settings />;
      case 'players': return <Players />;
      case 'city':
        return (
          <CityPicker
            lang={app.lang}
            selected={app.city.id}
            changing
            onBack={() => go({ name: 'menu' })}
            onPick={(id) => {
              store.updateSettings({ city: id });
              refresh();
              go({ name: 'menu' });
            }}
          />
        );
      default: return <Menu />;
    }
  }
}
