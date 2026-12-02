# Sprout Hollow — a cozy gardening game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/vivcupu21/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/vivcupu21/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Entry for the make.fun bounty **"Make the best gardening game"**
(`best-gardening-game-20261201-2200`). A complete HTML5 gardening game that
runs from static files in a desktop browser — no network, no build step.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). Plant seeds, water the beds, harvest ripe crops, sell them, and earn
300 coins before Day 40.

- **Plant** — pick a seed in the Seed Pouch, click an empty bed (key `1`).
- **Water** — water planted beds so crops grow overnight (key `2`). Rain
  waters every bed for free.
- **Harvest** — pick ripe, sparkling crops into the Harvest Basket (key `3`),
  then sell them with `X` or the Sell button.
- **End Day** — `E` advances the day; watered crops grow, seasons change
  every 10 days. Crops grow 50% faster in their favourite season and slower
  in winter.
- Move with **arrows / WASD** or the mouse, **Space** uses the selected tool,
  **B** buys the selected seed, **M** toggles sound.

Five crops (Carrot, Tomato, Sunflower, Strawberry, Pumpkin) each grow through
four visible stages — seed, sprout, growing, ripe — across 12 garden beds,
four seasons, and changing weather.

## Files

- `game/` — the playable game (vanilla JS + canvas, zero dependencies)
  - `index.html` — page shell
  - `src/config.js` — crops, seasons, tuning
  - `src/audio.js` — synthesized WebAudio sound effects
  - `src/state.js` — game state, rules, shop, seasons
  - `src/input.js` — keyboard + mouse, UI layout
  - `src/render.js` — all canvas drawing
  - `src/main.js` — game loop
- `screenshots/` — 4 real renders of the game's own code
- `vendor/makefun-game.ts` — make.fun dossier library, copied from the kit unchanged
- `main.ts` — entry program: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` (Node 22, stdlib only)

## License

MIT — see [LICENSE](LICENSE).
