# AGENTS.md – Müll Rush

A fast, learnable waste-sorting game for Wien, Graz and Linz. Keep the night-blue visual style. Each city has its own accent colour, skyline, power-up names and sorting rules.

## Stack and commands

- Vite + **TypeScript (strict, `noUncheckedIndexedAccess`)** + Preact (TSX) + **Tailwind CSS v4** (`@tailwindcss/vite`). No other runtime dependencies.
- `npm run dev -- --host`, `npm test` (Vitest), `npm run test:e2e` (Playwright, `e2e/`, runs against the production build with installed Chrome), `npm run build` (runs `tsc --noEmit` first).
- Before finishing a change, run `npm test` and `npm run build`; run `npm run test:e2e` when you touch screens or flows. CI runs all three.

## Structure

```
src/
  app/          App.tsx (router + onboarding flow), context.ts, i18n.ts
  data/         types, item catalogue, cities/{wien,graz,linz,shared,index}.ts, skylines
  game/         pure domain logic, no DOM
    session.ts        round rules (normalised 0..1 board coordinates), unit-tested
    achievements.ts, random.ts (seeded PRNG)
    audio/            context.ts (shared AudioContext, gesture unlock, iOS silent-switch fix),
                      synth.ts (chiptune notes/noise), sfx.ts (sound effects), music.ts (title loop), haptics.ts
    engine/           canvas runtime, one responsibility per file
      GameEngine.ts     orchestrator: frame loop, countdown, pause, lifecycle
      Renderer.ts       canvas sizing + drawing one frame
      SpriteCache.ts    pre-rendered item bitmaps (no per-frame emoji text)
      backdrop.ts       static sky/skyline layer
      Particles.ts      pooled confetti
      PointerInput.ts   tap / drag / drop / flick
      geometry.ts       pure hit-testing + flick maths (unit-tested)
      hud.ts            quantised HUD snapshot + diff (unit-tested)
      types.ts          EngineEvents, DropTargets, EngineTheme
  storage/      index.ts (public API + `store`), schema.ts, migrations.ts, Store.ts
  ui/
    components/ primitives (Button, Panel, typography, brand, controls, layout, cx)
    hooks/      useLatest, useExpire, usePrefersReducedMotion
    screens/    one file per screen
      game/       GameScreen (composition), useGameEngine (engine ↔ UI), useGameKeyboard,
                  gameUiState (pure reducer, unit-tested), BinRegistry (DOM bins: drop targets,
                  FLIP, bounce), Hud, ComboMeter, BinTray, ReviewSheet, BoardOverlays
      landing/    Landing (home → city select), CitySelect (arcade character select),
                  RetroBackdrop (calm sunset + grid), arcadeData.ts (pure, unit-tested), copy.ts
  styles/app.css  Tailwind theme + custom variants (only stylesheet)
```

### Architecture rules

- Keep `game/` free of Preact and DOM layout code. The engine talks to the UI only through `EngineEvents` (out) and `DropTargets` (queries).
- Put pure logic in plain functions or reducers and unit-test it. Keep components and hooks thin.
- Long-lived callbacks (engine events, timers) read props through `useLatest` so they never go stale.
- Import shared UI from `ui/components` (the barrel) and storage from `storage` (never internal files).

## Title screen

- Every launch opens on `Landing`, as does tapping the logo in the top bar. New players: PRESS START → city select → profile → menu. Returning players get one "Continue as …" button → menu.
- Keep the home stage minimal to avoid bounce: logo, one headline, one line of copy, the city strip, PRESS START. Nothing else; facts live in the menu ("fact of the day") and Sorting A–Z. The only motion is the logo drop-in and twinkling stars (off with reduced motion).
- City select: ←/→ or swipe to choose, Enter to start, Esc back. Stat bars come from the real verdicts (`arcadeData.cityStats`).

## Audio

- `installAudioUnlock()` (in `main.tsx`) resumes audio on every gesture and sets `navigator.audioSession.type = 'playback'`, so sounds play with the iPhone's silent switch on. Never create another AudioContext; use `audioBus()`.
- Keep effects in the 500–2000 Hz range (where phone speakers are loudest) and route them through the master bus (it has a limiter).
- Music runs only on the title screen and stops on unmount.

## Styling rules

- Style with Tailwind utilities in the TSX. Don't add new CSS files or `@apply` component classes; reuse or extend the primitives in `common.tsx` instead.
- For per-item colours, set a CSS variable inline (`style={{ '--bin': color }}`) and use utilities such as `border-(--bin)/70` and `bg-(--bin)/15`.
- The game layout logic lives in `GameScreen.tsx`. `binSpan()` builds the 12-column phone grid (4 + 3 for 7 bins) and the two-column landscape grid.
- Bin buttons carry `data-bin={kind}`. Browser tests rely on it; in dev builds they can also read `globalThis.__muellRush`.

## First-round tutorial

- `game/Tutorial.tsx` shows before a brand-new player's first round (`!settings.tutorialDone && stats.gamesPlayed === 0`). The engine is created with `autoStart: false` and only starts on `controls.begin()`; it can't be paused before it starts.
- The city tip comes from `signatureRule()` (pure, tested), so it follows the real verdicts.

## Daily streak and sharing

- `game/streak.ts` derives the daily-challenge streak from `stats.dailyDates` (UTC dates, same calendar as the daily seed). One missed day per ISO week is bridged automatically ("streak freeze"); nothing extra is stored. Pure and unit-tested.
- Shown on the home "Continue" button (when at risk), the menu's daily card and the daily results. Achievements `streak3/7/30`.
- Daily results share Wordle-style text (`ui/dailyShare.ts`, pure); other modes share the image card (`ui/share.ts`). `RoundResult.outcomes` holds right/wrong per item in order.

## Results screen extras

- "Next goal" (`game/nextGoal.ts`, pure, tested): up to two reachable targets from saved data (streak at risk, close to best, next streak milestone, achievements within reach, other city, cards left). Tappable when there's a direct action.
- Install prompt (`ui/install.ts`, `screens/InstallCard.tsx`): after 2+ games, not again for 14 days after "Later". Native prompt on Chrome/Edge/Android; the event is captured by an inline script at the top of `index.html` (stylesheets would delay a later one). iPhone Safari gets a Share → Add to Home Screen guide. Tracked as `/install/<shown-native|shown-ios|accepted|dismissed>`.

## Seasonal content (Christmas edition)

- `data/seasonal.ts`: festive items live outside `ITEMS` (`ALL_ITEMS` = both). Every city still needs a sourced verdict for each; tests enforce it. Only ship items with an official rule in all three cities.
- Active 1 Dec – 6 Jan (`xmasActive`, UTC date). `poolFor(city, date)` adds them weighted; they never enter `collection`, so the 51-card progress stays comparable. Achievement `festive` (5 festive items in one round). Snow + an edition note on the title screen; a 🎄 filter in Sorting A–Z.
- E2E tests pin the clock (`page.clock.install`) so they pass in any month.

## Offline and analytics

- `vite-plugin-pwa` in `vite.config.ts` builds the service worker and the manifest (there is no hand-written manifest). New versions install in the background and apply on the next launch; never force a reload mid-round.
- Share card (`ui/share.ts`) draws item icons with the same `drawArt()` as the engine.
- Icons: `public/icon.svg`, `apple-touch-icon.png` (180, full-bleed), `icon-192/512.png`, `icon-maskable-512.png`.
- Analytics (`src/analytics.ts`): Vercel Web Analytics, cookie-free. Each screen is a virtual page view via `trackScreen()`. Once per session `/visit/<bucket>` (`first`, `same-day`, `back-1d`, `back-2-7d`, `back-8d-plus`, `back-unknown`) measures return rate; only the bucket is sent, the last-visit date stays in localStorage. Never send names or other personal data.

## Content rules

- If no emoji truly shows an item (crown cap, foil, nappy…), draw it in `src/data/itemArt.ts` (64×64 path data). `ItemIcon` and the engine's `SpriteCache` use the drawing automatically; the emoji stays as a fallback only for plain text.
- Every item needs a verdict and DE/EN tip in **every** city, and every verdict must point at one of that city's own bins. Tests enforce both.
- Verdicts follow the cities' official guides. Don't change one without a source; add the URL to the city's `sources`.
- Where a city's own sources conflict, use `alsoOk` instead of guessing (e.g. Linz kitchen roll: Bio or Rest).
- `tests/cities.test.ts` locks the researched rules that make the cities differ. Update it only with a cited reason.

## Quality bar

- 60 fps on phones. The engine uses no per-frame `fillText` for emoji and keeps allocations out of the loop.
- Mouse, keyboard and touch all work. Bins are at least 54 px tall. Respect safe areas, `100dvh`, portrait and landscape.
- Respect both `prefers-reduced-motion` and the per-player reduced-motion setting.
- Commit messages: short and imperative.
