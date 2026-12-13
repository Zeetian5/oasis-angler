# Oasis Angler

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Zeetian5/oasis-angler/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Zeetian5/oasis-angler/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

**Cast the mirage. Land the legend. Sell at the bazaar.**

A bright midday fishing game set on a desert oasis lagoon — turquoise water,
golden dunes, palm shade, striped bazaar tents, carpets, clay jars and camels.
You fish from a carpet-covered dock while the market watches; every catch is
weighed, priced and counted in the log, and at dusk the merchants buy your
whole creel.

## The game

- **Cast** — hold SPACE (or mouse) to charge, release to throw the bobber.
  Farther casts reach deeper, wilder water.
- **Strike** — nibbles dip the bobber and lie; the real bite plunges it with a
  ring and a short STRIKE window. Strike at a nibble, or too late, and the
  fish is gone.
- **Fight** — hold to reel, watch the tension needle: keep it in the green.
  The fish telegraphs its surges ("IT SURGES — EASE OFF!"); pin the needle
  and the line snaps, let it go slack and the fish shakes free. Distance and
  stamina bars track the duel, and big fish leap clear of the water.
- **Counted** — landed fish land in the catch log with species, rarity stars,
  weight and coin value; totals show the day's fish, kilos and worth.
- **16 species** drawn distinctly (Sandperch, Saffron Barb, Mirage Koi, Palm
  Catfish, Turquoise Dace, Coral Oscar, Dune Pike, Oasis Arowana, and the
  legendary Sunscale Carp, Mirage Queen and Old Well Leviathan), five rarity
  tiers, each with its own size and price curve.
- **4 spots × 4 times** — Palm Lagoon, Bazaar Pool, Dune Spring and Moon Well,
  at dawn, noon, dusk or night, each with its own species table and mood;
  weather (sirocco breeze, golden hour, calm mirror, heat haze) tilts bite
  speed and rarity.
- **Bazaar shop** — 4 rods, 4 lures, 4 baits with real effects (reel speed,
  tension forgiveness, strike window, rarity odds), bought with coins.
- **Quests and badges** — five quests with progress bars and coin rewards,
  six badges for milestones.
- **Day cycle** — the clock advances with every cast; press Enter to sell the
  creel into a day summary and start a new dawn. Seeded RNG (daily seed, or
  `?seed=`), WebAudio synth (lapping water, splashes, reel clicks, chimes),
  `M` to mute. Fully offline, no libraries.

## Controls

| Key | Action |
| --- | --- |
| SPACE hold / release | charge and cast · strike · hold to reel |
| Mouse hold / release | same as SPACE; click chips and shop cards |
| 1–4 | choose spot |
| T | cycle time of day |
| B | cycle bait |
| S | open / close the bazaar shop (↑↓←→ + Enter to buy) |
| Enter | sell up and end the day |
| M | mute |

## Run it

```sh
node serve.ts          # http://127.0.0.1:8080
```

Or open `game/index.html` through any static server. Add `?seed=123` for a
reproducible day, `?shot=cover|bazaar|night|landed` for staged screenshots.

## Source layout

- `game/index.html` — page shell; the only DOM the game needs.
- `game/src/data.js` — species, spots, times, weather, gear, quests, badges.
- `game/src/state.js` — pure game rules: seeded RNG, cast/bite/fight state
  machine, shop, day cycle. No DOM; runs headlessly in Node.
- `game/src/fish.js` — parametric fish: sixteen silhouettes from one body plan.
- `game/src/art.js` — the oasis scene (sky, dunes, tents, palms, water, dock,
  angler, leaping hooked fish with the line to its mouth).
- `game/src/panel.js` — top banner and dense side panel (log, totals, tackle,
  spot/time chips, quests, badges).
- `game/src/overlays.js` — message bar, charge meter, tension plate, hooked
  banner, landed card, bazaar shop, title, day summary.
- `game/src/render.js` — composes one 1280×800 frame from state alone.
- `game/src/audio.js` — WebAudio synth; `game/src/input.js` — keyboard/mouse.
- `game/src/shots.js` — deterministic screenshot staging through the real
  state APIs; `shots.json` lists the four shots.
- `main.ts` — make.fun entry program; measures screenshots against the
  harness gate, copies `game/` + `screenshots/`, writes `dossier.json`.
- `vendor/makefun-game.ts` — vendored make.fun library (unchanged).
- `serve.ts` — tiny static server for local play.
