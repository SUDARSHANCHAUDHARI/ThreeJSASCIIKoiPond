# ThreeJSASCIIKoiPond Repository Instructions

## Scope

ThreeJSASCIIKoiPond is a single static page, `index.html`, with no build step and no asset files. Node checks live in `checks/`, and the shared `threejs-sites` Worker answers `/api/visits` and holds the `DB` binding; `functions/api/visits.js` is the older Cloudflare Pages version of the visit counter, kept but not deployed. Its runtime is three.js r170 (ES modules from jsDelivr through an import map, pinned to an exact version) and Google Fonts. Do not add a framework, bundler, backend or analytics unless the project owner explicitly asks.

## Behavior contracts

- The simulation lives between `// SIM-START` and `// SIM-END`. It is plain JavaScript with no THREE or DOM use, so `checks/sim-check.mjs` can cut it out and run it. The Python terminal version (`PythonASCIIKoiPondTerminal/koi_pond.py`) is a line-for-line port with the same constants, `rng`, `hash2`, `vnoise` and step order; keep the two in step.
- Four animals: `koi`, `butterfly`, `dragonfly`, `firefly`, with `DEFAULT_COUNT` and `MAX_COUNT`. Changing the animal or the count rebuilds the pond from the seed.
- The pond is `WORLD_H` = 80 units tall and as wide as the screen. A resize keeps the animals where they are on screen.
- Koi: five patterns (kohaku, sanke, showa, ogon, chagoi) in turn. Each koi is a chain of `KOI_SEGS` dots; the head leads with a sine wobble and the body follows. A pellet within `PELLET_RANGE` (28) pulls the koi at 1.7× speed; a koi eats a pellet within `EAT_DIST`.
- A click is `poke`: on the koi pond it drops 5 pellets (at most `MAX_PELLETS` = 40); for the other animals everything within `SCARE_RADIUS` flees for `SCARE_TIME` seconds. `F` pokes a random spot.
- Rendering is two passes, like the ASCII Christmas tree. Pass 1 draws the pond into a render target with 2 texels per cell across and 3.5 down (square texels, so round points stay round): water and ripples, layer 0 (koi), lily pads, layer 1 (pellets and flying animals), layer 2 (additive firefly glow). Pass 2 is the ASCII shader: glyph index `floor(clamp(pow(lum, 0.75) * 1.1, 0.0, 0.999) * uCount)` over ` .,:-~=+*vxo%#&W@`.
- Backdrop per animal through `BACKDROP` and the `uScene` uniform: 0 open water (koi), 1 meadow (butterfly, lily pads hidden), 2 reeds and cattails along the left, right and bottom banks (dragonfly, firefly; pads discarded on the bank). `meadow`, `bank` and `reeds` in `pondCommon` match `Canvas.meadow`, `bank` and `reeds` in the Python twin.
- Colour management is off before the first `THREE.Color`, and the output is linear, so shader colours are screen colours.
- Keys: `1`-`4` animal, `F` feed, `+`/`-` count, `H` cell size, `S` screenshot, `V` record, `Space` pause, `R` restart. Keys and the panel change the same state and `syncPanel` copies it back. A focused panel button or slider keeps Space, Enter and the arrows for itself.
- URL option `animal` picks the starting animal.
- The hamburger button opens and closes the settings with correct `aria-expanded`. Keep `[hidden] { display: none !important; }`, because `.panel` and `.nogl` set `display: grid`.
- `prefers-reduced-motion` starts paused. Clicks, keys and the panel still work.
- When WebGL is unavailable, the page shows the `#nogl` message instead of a blank screen.
- Keep the `window.__pond` test hook (`state`, `sim`, `setAnimal`, `poke`, `grid`, `drawAt`). `drawAt(t)` rebuilds the pond, runs it to t seconds in 1/30 s steps, pauses and draws that frame, because background tabs throttle `requestAnimationFrame`.
- The visit counter posts at most once per browser per day to `/api/visits` (site name `koipond`) and stays hidden when it cannot be reached or while recording.
- Change the look only when the project owner asks, one part at a time.

## Verification

Syntax-check the module script before committing:

```sh
awk '/<script type="module">/{f=1;next}/<\/script>/{f=0}f' index.html > /tmp/asciikoipond-check.mjs && node --check /tmp/asciikoipond-check.mjs
```

The Node checks live in `checks/`. Run everything below from `checks/`. First fetch the vendor file into `checks/vendor/` (ignored by Git):

```sh
curl --create-dirs -fsSLo vendor/three.module.js https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js
```

Then run each check and its control:

```sh
node sim-check.mjs      # exit 0: determinism, pellet range (pi/4 toward an in-range pellet, ignores one 29 units away), eating, scatter, 5-pellet clicks and the 40 cap, 5 patterns, all 4 animals draw
node control-sim.mjs    # exit 1: same check with the pellet range test removed
node api-check.mjs      # exit 0: import map pins three@0.170.0, vendor is r170, every THREE.* name the page uses exists in r170
node control-api.mjs    # exit 1: same check with a removed API (THREE.sRGBEncoding) added to the page
```

A shader or WebGL error does not show up in these checks. It only appears in the browser console, so serve the folder (`python3 -m http.server -b 127.0.0.1`) and ask the owner to confirm the render. The bind address is not optional: without it `http.server` listens on every interface and serves the whole folder. Do not use browser automation, screenshots, recordings or traces unless the project owner explicitly authorizes that exact action in the current request.

## Repository safety

- Use `SUDARSHANCHAUDHARI <sunny.sudarshan@gmail.com>` for Git operations.
- Stage files explicitly; do not use `git add .`.
- Never commit `.env*`, credentials, private keys, host-local state, or generated caches.
- This repository is **public**: the project owner approved public visibility on 2026-12-05. Everything committed here is world-readable, so never add anything that should not be.
- Do not add GitHub Actions workflows.
