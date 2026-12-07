# Warung Senja — Kunang Pulang Sebelum Fajar

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Ayikrevendevous27/point-click-game-01/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Ayikrevendevous27/point-click-game-01/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete original point-and-click game, painted entirely with canvas
vector art — no images, no network, no copied art. One dusk-lit scene at
the edge of a village, one small story, one spirit who needs to get home.

## The story

You are Rara, the stall keeper's daughter at Warung Senja, a night food
stall where the road meets the rice fields. A lost firefly spirit named
Kunang has drifted away from its swarm, and its light is fading. If Kunang
cannot glow brightly enough to find the little roadside shrine, it will
never get home before dawn.

Help Kunang in three story steps:

1. **Talk to Kunang** — learn that it needs something warm to glow again.
2. **Brew melati tea** — use the tea leaves on the kettle over the clay
   stove, then give the hot tea to Kunang. Its light returns, and a small
   brass key tumbles from its wings.
3. **Open the shrine door** — use the brass key on the little shrine, and
   Kunang flies home in the warm light before dawn breaks.

## How it plays

- **Point and click** with the mouse: hovering a hotspot changes the cursor
  and shows a label; clicking answers at once. Keyboard works too
  (`1`–`4` pick an inventory object, `Esc` puts it down, `M` mutes).
- **Four hotspots** that look usable: Kunang, Rara, the kettle on its
  stove, and the shrine door.
- **An NPC who remembers**: both Kunang's and Rara's lines change with
  what you have already done — they never repeat the opening line once the
  story has moved on.
- **Inventory strip** at the bottom: pick an object up, then click where
  to use it. Wrong combinations get a gentle, story-shaped hint.
- **Synthesized sound only**: clicks, pouring, a glow chime, the lock, and
  a small dawn melody — all made with Web Audio, no audio files.

## The scene

Dusk sky, a low moon, banana-tree silhouettes, a striped awning, a paper
lantern swaying over jars of krupuk, a steaming brass kettle — everything
is drawn in code in `game/src/scene.js`.

## Files

- `game/index.html` — the page; the canvas, the status line, nothing else.
- `game/src/main.js` — the loop, the mouse and keyboard, the overlays.
- `game/src/scene.js` — painting: sky, village, stall, Rara, Kunang, shrine.
- `game/src/hotspots.js` — hotspot positions, hit tests, hover labels.
- `game/src/dialogue.js` — every line, and how lines change with memory.
- `game/src/inventory.js` — the strip and the objects in it.
- `game/src/puzzle.js` — the story's state machine.
- `game/src/audio.js` — the synthesized sounds.

## Play it

Serve `game/` with any static server (for example `node serve.ts` if you
add one, or `python3 -m http.server` inside `game/`) and open
`index.html` in desktop Chrome. No build step, no network request.

## License

MIT — see `LICENSE`.
