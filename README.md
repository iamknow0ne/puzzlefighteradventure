# Puzzle Fighter Adventure

A roguelite puzzle fighter for phones, in English and French. Drop pairs of gems, fuse them into giant power gems, and smash them with crash gems to land combos in a painted 2D fight.

**Play:** https://iamknow0ne.github.io/puzzlefighteradventure/

On a phone, use "Add to Home Screen" to play full screen. Progress is saved in the browser.

## Run it locally

No build step and no dependencies:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

| File | What it does |
| --- | --- |
| `data.js` | Heroes, relics, items, enemies, events, upgrades |
| `engine.js` | Board, gem fusion, falling pairs |
| `game.js` | Fights, runs, saving |
| `duel.js` | Fighters, moves, stages, camera |
| `anime.js` | Drawn characters, used until the painted ones load |
| `painted.js` + `sprites/` | Painted characters |
| `render.js`, `art.js`, `fx.js` | Screen drawing, gems, WebGL effects, sound |
| `ui.js` + `ui/` | Menus, icons, backgrounds |
| `i18n.js` | French text; add another language here |

The art was painted locally with the Anima model in ComfyUI.
