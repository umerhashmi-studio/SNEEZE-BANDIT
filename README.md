# Sneeze Bandit

![Pippo and the Golden Pineapple](assets/cover.webp)

An HTML5 physics heist. Pippo can inhale three objects. The last one in is the first one out. Get the Golden Pineapple past the security bot and into the van.

## Play the first heist

Download the repository, unzip it and open **index.html** in a WebGL 2 browser. Keep the assets folder beside the page. The checked-in build needs no server or external scripts.

1. Tap a prop to load it. Tap the first numbered slot to unload it.
2. Drag from the gold pad toward the target. Drag farther for power. Release to sneeze. Drag back to the starting point to cancel.
3. A miss returns the item to the tray. Use Undo for the previous shot or Retry for the current room. Checkpoints are local to your browser and may be unavailable in private windows.
4. Pause to enable tap aim, left-handed dragging, reduced motion or high contrast. With tap aim, choose a point in the field and press Fire.

| Keyboard | Action |
| --- | --- |
| 1, 2, 3 | Pick a tray item from left to right |
| Backspace | Unload the next item |
| Hold Space, then release | Aim, then fire |
| Up / Down | Change direction while aiming |
| Left / Right | Reduce or increase power |
| Z / R | Undo / restart room |
| Escape | Cancel aim or pause |

## The Last Pineapple

The first playable build has one complete level across three rooms. Ring both bells in Produce, open the Stockroom and choose the ramp or spring in the Loading Bay. The guard follows a squeak for eight seconds. Aiming freezes the guard. Delivery, clean run and ramp trick are separate permanent marks. Clean runs allow misses but exclude Undo and Retry.

The wider campaign and human pacing study remain future work. The design target is 2–3 minutes for a first clear. There is no forced timer.

## Develop

Use Node 20 or newer. Run the following from the repository root.

```sh
npm ci
npm test
npm run build
```

The build regenerates index.html with assets referenced by path. It also exports Sneeze-Bandit.html as a portable, single-file version with embedded assets. Only the former is tracked. Commit the regenerated index.html alongside source changes.

| File | Role |
| --- | --- |
| src/physics.js | Fixed 60 Hz simulation, room rules, predictions and hit tests |
| src/art.js | Three.js character rig, animated props, materials and lighting |
| src/game.js | HUD, input, room flow, saves, assist modes and effects |
| src/audio.js | Original synthesized sound effects |
| src/shell.html and src/style.css | Responsive layout, title and menus |
| test/physics.test.js | Regression tests for both solutions and guard timing |
| test/browser.py | Chromium mouse and emulated touch runs |

For browser tests, build first, then run the following with Python 3. An existing Chromium binary can also be selected using CHROME_PATH.

```sh
python -m pip install playwright
python -m playwright install chromium
python test/browser.py
```

The renderer uses procedural 3D geometry over an illustrated supermarket backdrop. All game assets load locally. Three.js, Lilita One and Nunito license notices are embedded in the built page.
