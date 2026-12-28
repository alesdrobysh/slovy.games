# Словы (slovy.games)

[Словы](https://slovy.games) offers three free daily word games in Belarusian.
New puzzles arrive at midnight in Minsk. Players can start without an account
and keep their progress on the device.

| Game | How to play |
| --- | --- |
| [Сакрэтна](https://slovy.games/sakretna) | Reveal words in a Belarusian Wikipedia article and guess its title. |
| [Побач](https://slovy.games/pobach) | Guess the hidden word using the semantic similarity of each guess. |
| [Валошка](https://slovy.games/valoshka) | Form words from seven letters. Every word must include the center letter. |

## Getting started

The app uses Next.js 16, React 19 and TypeScript. The repository includes
the game data, so you can run it without API keys or a separate data checkout.

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) for the game hub.

Two additional routes are useful during development.

- [Mini crossword](http://localhost:3000/mini?show=true) requires `show=true`.
  Add `&puzzle=1` to open the first puzzle.
- [Year in review](http://localhost:3000/wrapped?preview=1) accepts `preview=1`
  outside the December 20–January 10 reveal window.

## Development commands

| Command | Purpose |
| --- | --- |
| `npm test` | Run Jest tests. |
| `npm run lint` | Check formatting and lint rules with Biome. |
| `npm run validate-data` | Check Побач vocabulary, targets and vector size, and verify that Сакрэтна articles are winnable. |
| `npm run storybook` | Start Storybook at [localhost:6006](http://localhost:6006). |
| `npm run test-storybook` | Run the Сакрэтна page stories with Vitest. |
| `npm run build` | Validate game data and create a production build. |
| `npm start` | Serve the production build locally. |

See [AGENTS.md](AGENTS.md) for UI conventions covering typography, design
tokens and Storybook stories.

## Project structure

- [src/app/](src/app/) contains App Router pages, API routes and layouts.
  The mini crossword lives in [src/app/mini/](src/app/mini/).
- [src/games/](src/games/) contains the logic, components and hooks for
  Сакрэтна, Побач and Валошка.
- [src/shared/](src/shared/) contains the design system and shared utilities.
  [GAMES](src/shared/types/index.ts) controls which games appear on the hub.
- [scripts/](scripts/) contains the data validator and the Сакрэтна article refresh script.

## Game data and daily schedules

| Game | Files in this checkout | Source |
| --- | --- | --- |
| Побач | [src/data/](src/data/) — `words.json`, `vectors.bin`, `targets.json` | `slovy.data/pobach/data/` |
| Валошка | [puzzles.json](src/games/valoshka/data/puzzles.json) | `slovy.data/valoshka/data/` |
| Сакрэтна | [articles and title lemmas](src/games/sakretna/data/) | [Wikipedia article refresh script](scripts/fetch-sakretna-articles.mjs) for article bodies |
| Mini crossword | [grids and clues](src/data/mini/) | [Mini schedule](src/app/mini/schedule.ts) selects a grid by puzzle number |

### Updating Побач and Валошка

With [slovy.data](https://github.com/alesdrobysh/slovy.data) set up alongside
this repository, run the following from the `slovy.games` root.

```bash
make -C ../slovy.data verify-game GAME_DIR=../slovy.games
```

This checks the upstream data, compares all four files byte for byte and
checks the Валошка start date. Review any differences before copying data.
When the upstream snapshot is ready, update both games together.

```bash
make -C ../slovy.data deploy GAME_DIR=../slovy.games
npm run validate-data
git diff --stat
```

The Makefile deploy target copies files into this checkout and verifies
them locally. Vercel runs [the production build](vercel.json) separately.

Daily game dates use [GAME_EPOCHS](src/shared/config.ts). Побач plays
`history` by day index, then `pool` in order. Before reordering future
targets upstream, move played words through the current Minsk day into
`history`. Keep the epoch unchanged unless intentionally resetting a schedule.

## Optional configuration

Set local values in `.env.local`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST` | Configure PostHog analytics and the ingestion host. |
| `NEXT_PUBLIC_UNWANTED_FORM_ACTION`, `NEXT_PUBLIC_UNWANTED_WORD_ENTRY`, `NEXT_PUBLIC_UNWANTED_DATE_ENTRY` | Configure the Валошка word reporting form and its word and date fields. |
| `MINI_BETA_TOKEN` | Visit `/?beta=<token>` to show Міні on the homepage. The proxy removes the matching parameter and sets `mini_beta=1` for 180 days. |
