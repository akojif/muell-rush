# 🗑️ Müll Rush

[![CI](https://github.com/akojif/muell-rush/actions/workflows/ci.yml/badge.svg)](https://github.com/akojif/muell-rush/actions/workflows/ci.yml)

**A fast waste-sorting game for Wien, Graz and Linz, where every city plays by its own rules.**

▶ **[Play it](https://muell-rush.vercel.app/)**: free, no sign-up, works offline.

<p align="center">
  <img src="docs/home.png" alt="Title screen: pixel MÜLL RUSH logo, the question 'Eggshells in the organic bin? Depends on where you live.' and a PRESS START button" width="280">
</p>

## Same rubbish, different rules

| Item | Wien | Graz | Linz |
| --- | --- | --- | --- |
| 🥚 Eggshells | General waste | Organic | Organic |
| 🍖 Meat & bones | General waste | General waste | Organic |
| 🪞 Small mirror | Mistplatz | General waste | General waste |

All 51 items follow the cities' official sorting guides (checked November 2026; sources in `src/data/cities/`). Found a wrong rule? [Open an issue](https://github.com/akojif/muell-rush/issues) with a link to the official source.

## Run it

```sh
npm install
npm run dev        # open the printed network URL on your phone
npm test           # unit tests
npm run test:e2e   # end-to-end tests (uses your installed Chrome)
npm run build
```

Built with TypeScript, Preact, Tailwind CSS, a Canvas game engine and a Web Audio synth. Architecture and content rules are in [AGENTS.md](AGENTS.md).

## License

[MIT](LICENSE) © 2026 Francis Akoji
