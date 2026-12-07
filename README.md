# point-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/LangsJr/point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/LangsJr/point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Lampkeeper's Last Light** — a point and click story in one room, at dusk. The great lamp is dark, old Bram's knee won't take the stairs, and his logbook is missing. Talk to Bram, find the logbook on the bookshelf, take the cellar key, fetch the oil and light the signal lamp so the boats come home. Bram remembers everything you do: his lines change after each step.

## How it plays

- Click to walk; click a hotspot and Mara walks over and uses it at once.
- Click an inventory item, then a hotspot, to use it (or press 1 / 2 to select).
- Every puzzle step follows from the story — talk first, then search, then fetch — never combine-everything-with-everything.
- `H` shows a hint for the current step, `Esc` closes dialogue, `R` restarts after the ending.
- All art is drawn in code with Canvas 2D — no images, no network, no sound files.

## Files

- `game/index.html` + `game/style.css` — the page and the canvas.
- `game/src/config.js` — tuning, palette, hotspot geometry, every line of dialogue.
- `game/src/state.js` — the state, the story flags (Bram's memory) and the inventory.
- `game/src/dialogue.js` — which line Bram says, from the flags.
- `game/src/puzzle.js` — the hotspot chain, in story order.
- `game/src/scene.js` — every pixel of the cottage, painted in code.
- `game/src/input.js` — mouse and keyboard, hover labels, the answering cursor.
- `game/src/shots.js` — the deterministic `?shot=` scenes for screenshots.
- `game/src/main.js` — boot, the fixed-step loop, walking.
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Serve `game/` with any static server (or open `game/index.html`) and play in a desktop browser. Node 22, standard library only, deterministic screenshots via `?shot=start|play|talk|win&seed=1`.
