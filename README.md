# EMBERFALL — Ashes of the Ninth Spire

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/nyaa-desu/makefun-deckbuilder-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/nyaa-desu/makefun-deckbuilder-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in the browser. You are **Wren, last
ember-knight**, climbing a burning spire floor by floor. Draft a deck from the
ashes, read your enemies' telegraphed intents, spend every spark of energy
wisely — and face **The Pyre Sovereign** on the fifteenth floor. Death ends
the run; the seed decides the spire.

## Content

- **46 cards** (attacks, skills, powers; common / uncommon / rare; every card
  has an upgraded `+` version) plus 2 curses events can saddle you with
- **15 enemy kinds** across three floor bands — the Ashen Stair, the Ember
  Galleries, the Crown of Smoke — including **3 elites** and a two-phase boss
- **16 relics**, **5 potions**, **8 story events**
- A **branching 15-floor map**: battles, elites, rest sites (heal or upgrade),
  merchants (buy cards/relics/potions, burn a card out of your deck),
  mysteries and treasure rooms
- Full combat system: 3 energy, draw 5, Block, Vulnerable, Weak, Burn,
  Strength, exhaust, powers, enemy intents, card rewards (draft 1 of 3 or skip)

## How to play

Open `game/index.html` in a desktop browser (or `node serve.ts`, then
http://localhost:8080). No network, no build step, no assets — all art is
drawn in code (SVG silhouettes + CSS), sound is tiny WebAudio bleeps.

- **Map:** click a glowing room to climb into it.
- **Combat:** click a card (or press **1–9**); targeted cards then ask for an
  enemy. **E** / **Space** ends the turn, **D** views your deck, **Esc** backs out.
- The badge above each enemy is exactly what it will do next turn.
- Add `?seed=anything` to the address for a different, deterministic spire.
  `?shot=cover|combat|map|reward` stages the screenshot scenes.

## Source layout

| File | What it holds |
| --- | --- |
| `game/src/data-cards.js` | The 46-card pool and rules-text generation |
| `game/src/data-foes.js` | 15 enemy kinds, intents, encounter tables |
| `game/src/data-relics.js` | 16 relics, 5 potions, 8 events |
| `game/src/state.js` | Run state, map generation, rewards, shop, events |
| `game/src/combat.js` | Turn-based combat engine (pure logic, no DOM) |
| `game/src/render.js` | Every screen as HTML: title, map, combat, reward, shop, rest, event, end |
| `game/src/art.js` | SVG icons, silhouetted figures, the burning spire |
| `game/src/main.js` | Screen flow, input, ember particles, sound |
| `game/src/shots.js` | Deterministic screenshot scenes |
| `game/src/rng.js` | Seeded RNG — a run is fully described by its seed |

`node main.ts` copies `game/` and `screenshots/` to `/output` (or
`$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via `vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`.
