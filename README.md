# Paperfold Tactics — The Desk War

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/yorstann/paperfold-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/yorstann/paperfold-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

A turn-based tactics game about origami heroes defending a desk from ink
pests. Five folded heroes — Kiko the Crane, Pond the Frog, Boro the Turtle,
Sable the Fox and Luma the Moth — battle ink beetles, pin wasps, eraser
brutes and the Staple Golem across three maps: the Ink Spill, Ruler Bridge
and the Golem's desk.

## How it plays

- **Initiative turn order** — every unit acts in speed order, shown on the
  ribbon at the top; the active fold is marked on the board.
- **Move, then act** — teal diamonds show reachable tiles (terrain costs
  apply), red rings mark targets in range, and hovering a target shows a
  **damage forecast**: damage, hit chance, cover, flank and counter.
- **Terrain matters** — book stacks give cover and +1 range to ranged folds,
  ink spills sog anyone standing in them, teacups block movement, and only
  flying folds can cross the desk gap (everyone else uses the ruler bridge).
- **Skills that combine** — the fox deals +4 from behind, the turtle halves
  damage to adjacent allies, the frog splash-hops into clusters, the crane's
  paper dart ignores cover at range 3, and the moth mends allies.
- **Readable enemy AI** — pests pick the tile and target with the best
  expected damage, advance on the nearest hero otherwise, and the Staple
  Golem telegraphs its 3×3 staple slam a turn ahead in red.
- Misses always say why in the battle log ("the book stack gave 15% cover").

## Run it

Static files, no build step, no network: serve `game/` with any static
server (or open `game/index.html`) in desktop Chrome. Click to move and
attack, Enter to continue past banners, R to restart.

Hand in the entry with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`,
which copies `game/` and `screenshots/` to the output and writes
`dossier.json` with the vendored make.fun builder.

## Layout

- `game/src/data.js` — unit classes, terrain, the three maps
- `game/src/rules.js` — movement, damage forecast, combat, enemy AI
- `game/src/render.js` — desk, board, origami unit art, HUD panels
- `game/src/main.js` — game state, turn flow, input, screenshot staging
- `main.ts` — entry program; `vendor/makefun-game.ts` — kit library, unchanged

MIT licensed.
