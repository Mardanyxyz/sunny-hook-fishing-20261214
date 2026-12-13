# sunny-hook-fishing-20261214

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Mardanyxyz/sunny-hook-fishing-20261214/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Mardanyxyz/sunny-hook-fishing-20261214/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**SUNNY HOOK! Big Fish Bay** — a bright, big-fish fishing game for the browser. Hold to charge your cast, release to throw, read the bobber (a nibble is not a bite), hook on the BITE, then fight the fish on a line-tension meter: reel in the green, ease off when it surges or the line snaps. Three spots (Sunny Pier, Coral Reef, Deep Drop), four times of day, ten original species drawn procedurally on canvas, a counted catch log, a dock shop with four upgrade lines, and a daily quota to beat. Keyboard + mouse, static files, no network, WebAudio sound effects synthesized in code.

Bounty: https://make.fun/bounty/best-fishing-game-20261213-1200

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` in desktop Chrome. Controls: hold/release SPACE or mouse to cast and reel, ←/→ or mouse to aim, 1/2/3 change spot, B opens the shop/log, 4–7 buy upgrades, M mutes.

## Layout

- `game/index.html` — page shell (1280×480 canvas)
- `game/src/main.js` — game loop, states, input, fight simulation
- `game/src/species.js` — spots, day phases, species table, upgrades
- `game/src/fish-art.js` — procedural cartoon fish + splashes
- `game/src/world.js` — sky, bay, pier, angler
- `game/src/hud.js` — catch counter, tension meter, catch card, shop/log
- `game/src/audio.js` — synthesized WebAudio SFX
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes `dossier.json`)
- `vendor/makefun-game.ts` — make.fun kit library, unchanged
- `screenshots/` — 4 real renders of the game

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
