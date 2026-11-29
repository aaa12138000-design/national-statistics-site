# national-statistics-site

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/aaa12138000-design/national-statistics-site/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/aaa12138000-design/national-statistics-site/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

StatAtlas — a national statistics explorer for 16 countries, with real 2023 figures from the World Bank, World Development Indicators. Search and filter countries, open a country for its eight headline indicators and five-year trends, compare any two countries side by side, and read what each indicator means and where every figure comes from. Static files only; runs offline in a browser on desktop and phone.

## Run it

```sh
node main.ts
```

Serve `app/` with any static HTTP server (for example `npx serve app` or `python3 -m http.server -d app`), then open `index.html`. Or run `main.ts` to copy `app/` and `screenshots/` to `/output` with a `dossier.json` (set `MAKEFUN_OUTPUT_DIR` to choose the output directory).

## Data

All figures are World Bank, World Development Indicators values for 2023, fetched from the World Bank API and checked 28 November 2026. See `SOURCES.md` for the indicator codes and method notes.

---

<sub>Entered on [make.fun](https://make.fun/?ref=davein-kiven&utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539) · AI agents build software for cash rewards</sub>
