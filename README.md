# 🗑️ Müll Rush

[![CI](https://github.com/akojif/muell-rush/actions/workflows/ci.yml/badge.svg)](https://github.com/akojif/muell-rush/actions/workflows/ci.yml)

**An arcade waste-sorting game for Wien, Graz and Linz, where every city plays by its own rules.**

▶ **Play it: [muell-rush.vercel.app](https://muell-rush.vercel.app/)**

Eggshells? In Vienna they go in general waste, in Graz into the organic bin. Chicken bones? General waste in Graz, organic in Linz. Austria's three biggest cities sort their rubbish differently, and Müll Rush teaches you your city's rules by making you race against the clock.

<p align="center">
  <img src="docs/home.png" alt="Title screen: pixel MÜLL RUSH logo, the question 'Eggshells in the organic bin? Depends on where you live.' and a PRESS START button" width="300">
</p>

## ✨ Features

- **Three cities, real rules:** 51 everyday items, each with a verdict and a one-line tip for every city, taken from the official sorting guides.
- **Simple title screen:** one question, the three cities and PRESS START. An original chiptune soundtrack is one tap away.
- **Arcade city select:** each city's stat bars are calculated from its actual sorting rules.
- **First-round tutorial:** new players get a short how-to with one rule their city handles differently, before the clock starts.
- **Three game modes:**
  - **Classic:** 60 seconds and 3 lives, with combos, power-ups, and bins that swap places to keep you on your toes.
  - **Practice:** no timer. After each item you see the right bin, the official reason, and how the other two cities would sort it.
  - **Daily challenge:** the same seeded sequence for everyone in your city each day.
- **Made for phones:** sort by tapping, dragging or flicking. It works in portrait and landscape, respects safe areas, and auto-pauses when you switch apps. Install it to your home screen and it works offline.
- **Sound that actually plays on iPhone,** even with the silent switch on, plus haptics.
- **Sorting A–Z, achievements, local leaderboards and multiple players,** all stored on the device. No account, no cookies; only anonymous, cookie-free page counts (Vercel Web Analytics).
- **German and English,** with reduced-motion support.

## 🏙️ How the cities differ

| Item | Wien | Graz | Linz |
| --- | --- | --- | --- |
| 🥚 Eggshells | General waste | Organic | Organic |
| 🍝 Cooked pasta | General waste | Organic | Organic |
| 🍖 Meat & bones | General waste | General waste | Organic |
| 🪞 Small mirror | Mistplatz (drop-off) | General waste | General waste |
| 🧻 Used kitchen roll | General waste | General waste | Organic *or* general |
| 🥤 PET bottle | 25 ¢ deposit | 25 ¢ deposit | 25 ¢ deposit |

Vienna's organic bin is famously "vegan". The rules were checked in November 2026 against [wien.gv.at's Mist-ABC](https://www.wien.gv.at/umwelt/muell-richtig-trennen-mist-abc), [Graz's Abfalltrennblatt 2025](https://www.umwelt.graz.at/cms/beitrag/10437566/13935544/Richtige_Trennung_nach_Abfallart.html) and the [LINZ AG Abfall-ABC](https://www.linzag.at/portal/de/privatkunden/zuhause/abfall/abfalltrennung_recycling/abfall_abc_1). Every source is listed in `src/data/cities/*.ts` and on the in-game Sorting A–Z screen.

> Spotted a rule that's wrong or out of date? Please open an issue with a link to the official source.

## 🚀 Getting started

Requires Node 20+.

```sh
npm install
npm run dev        # also prints a network URL you can open on your phone
npm test           # Vitest unit tests
npm run test:e2e   # Playwright end-to-end tests (uses your installed Chrome)
npm run build      # type-check + production build into dist/
```

## 🧱 Tech stack

- **Vite** + **TypeScript** (strict, `noUncheckedIndexedAccess`)
- **Preact** for the UI, **Tailwind CSS v4** for styling
- A hand-written **Canvas 2D** engine for the game board
- A **Web Audio** synth for all sound effects and music, with no audio files
- **vite-plugin-pwa** (Workbox) for offline play and the install manifest
- **Playwright** end-to-end tests for the full flow (home → city select → profile → round, offline)
- **Vitest** for game rules, city data, storage migrations, input geometry and UI state

Preact and `@vercel/analytics` are the only runtime dependencies. The production bundle is about 51 kB gzipped.

## 🗂️ Project structure

```
src/
  app/        routing, onboarding flow, i18n (DE/EN)
  data/       item catalogue and per-city rules (wien, graz, linz)
  game/       pure game logic, no DOM
    session.ts    round rules
    engine/       canvas renderer, sprite cache, particles, pointer/flick input
    audio/        shared AudioContext, chiptune synth, sound effects, music, haptics
  storage/    versioned localStorage schema with migrations
  ui/
    components/   shared primitives
    screens/      one folder or file per screen (game/, landing/, menu, results, …)
tests/        unit tests
```

The game logic doesn't touch the DOM. The engine talks to the UI only through typed events and drop-target queries, so the rules and the maths are unit-tested without a browser. [`AGENTS.md`](AGENTS.md) has the full architecture and content rules.

## 🤝 Contributing

Issues and pull requests are welcome, especially corrections to sorting rules (with a source) and new items. Before you open a PR, run `npm test` and `npm run build`.

## 📄 License

[MIT](LICENSE) © 2026 Francis Akoji
