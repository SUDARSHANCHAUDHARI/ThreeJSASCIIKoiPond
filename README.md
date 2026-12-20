# ThreeJSASCIIKoiPond

**Live demo:** https://koipond.three.sudarshantechlabs.com

![License: MIT](https://img.shields.io/badge/license-MIT-green) ![three.js r170](https://img.shields.io/badge/three.js-r170-black) ![WebGL](https://img.shields.io/badge/platform-WebGL-blue)

> A pond drawn in coloured ASCII letters, rendered live with three.js. Koi swim under the lily pads and come to the food you drop, or switch to butterflies, dragonflies or fireflies.

ThreeJSASCIIKoiPond is a single-page WebGL piece. Twelve koi in five classic patterns cruise a dark pond with moving light on the water. Click the pond and five pellets land with a ripple, and every koi in range turns and swims to them. Switch the animal to butterflies, dragonflies or a night pond full of fireflies, and click to make them scatter. Every pixel on screen is a letter from a 17-step ASCII ramp.

## Screenshots

![ThreeJSASCIIKoiPond screenshot 1](screenshots/screenshot-1.jpg)
![ThreeJSASCIIKoiPond screenshot 2](screenshots/screenshot-2.jpg)
![ThreeJSASCIIKoiPond screenshot 3](screenshots/screenshot-3.jpg)
![ThreeJSASCIIKoiPond screenshot 4](screenshots/screenshot-4.jpg)
![ThreeJSASCIIKoiPond screenshot 5](screenshots/screenshot-5.jpg)

## Overview

The water and lily pads are painted by two small shaders, and every animal is a set of round points. All of it is rendered into a small off-screen image, and a full-screen shader then picks a letter for each character cell by its brightness and draws it in the cell's colour. A koi is a chain of dots: the head leads with a slow sine wobble and the body follows, which gives the swimming bend. The simulation is plain JavaScript, shared line for line with the terminal twin, [PythonASCIIKoiPondTerminal](https://github.com/SUDARSHANCHAUDHARI/PythonASCIIKoiPondTerminal), so the same seed gives the same pond in both. There is no model, no texture file, no npm install and no build step.

## Features

- **Koi** in five patterns: kohaku (white and red), sanke (white, red and black), showa (black, red and white), ogon (gold) and chagoi (bronze scales), with a waving tail and paddling fins. Koi swim under the lily pads.
- **Feeding**: click the pond and five pellets land with a ripple. Koi within range turn toward the nearest pellet, speed up and eat it with another ripple. Uneaten pellets fade after 15 seconds.
- **Butterflies** in four colours (morpho blue, monarch orange, cabbage white, sulphur yellow) with flapping wings.
- **Dragonflies** in blue, green and red that hover, then dart to a new spot.
- **Fireflies** on a night pond, each pulsing on and off at its own pace with a soft glow.
- A click scatters the butterflies, dragonflies and fireflies near it; startled fireflies flash.
- Lily pads with notches and two flowers, and moving caustic light on the water.
- Each animal has its own backdrop: open water for the koi, a grass meadow with small flowers for the butterflies, and a pond edged with reeds and cattails for the dragonflies and fireflies (dark at night).
- A **How many** slider (up to 30 koi, 40 butterflies, 30 dragonflies or 160 fireflies) and a cell size slider from 4 to 10 pixels.
- **Screenshot** saves a PNG; **Record** saves a video (MP4 where the browser supports it, otherwise WebM).
- A hamburger button opens the settings: **Animal**, **How many**, **Cell size** and **Capture**.
- Keyboard shortcuts: `1`-`4` animal, `F` feed or startle at a random spot, `+` / `-` how many, `H` cell size, `S` screenshot, `V` record, `Space` pause, `R` restart.
- URL option: `?animal=firefly` (or `butterfly`, `dragonfly`).
- A status line with the animal count, pellets on the water, how many were eaten and how many koi are swimming to food.
- Reduced-motion support: with `prefers-reduced-motion`, the pond starts paused; clicks, keys and the panel still work.
- A plain message instead of a blank screen when WebGL is not available.

## Usage

Open the page through any static file server:

```sh
git clone https://github.com/SUDARSHANCHAUDHARI/ThreeJSASCIIKoiPond.git
cd ThreeJSASCIIKoiPond
python3 -m http.server -b 127.0.0.1 8080
# open http://127.0.0.1:8080
```

Requirements: a current browser with WebGL 2 and an internet connection. three.js and the fonts load from a CDN.

## How It Works

- **Two passes.** The pond renders into an off-screen target with 2 texels per character cell across and 3.5 down, so each texel is square on screen and round points stay round. A full-screen shader samples each cell, takes its brightest colour channel as brightness and picks glyph `floor(clamp(lum^0.75 × 1.1, 0, 0.999) × 17)` from the ramp ` .,:-~=+*vxo%#&W@`, tinted with the cell's colour.
- **Draw order.** Water and ripples first, then the koi, then the lily pads, then pellets and flying animals, then the firefly glow with additive blending. That is why koi pass under the pads.
- **Backdrops.** The water shader has a scene switch. The meadow (butterflies) replaces the water with noise-shaded grass and flowers in small cells, and the lily pads are hidden. The reed scene (dragonflies, fireflies) blends noise reeds and cattails over the water near the left, right and bottom edges, and the pads stay off the bank.
- **Koi bodies.** Each koi is 16 dots. The head turns toward where it wants to go (at most 1.6 rad/s, faster when chasing food), and every other dot keeps a fixed distance from the one in front. The body is filled in across its width with a profile that is widest just behind the head and thins to the tail, and each body dot takes its colour from the fish's pattern and value noise.
- **Food.** A pellet within 28 units (the pond is 80 units tall) pulls a koi at 1.7× its cruising speed; within 1.6 units it is eaten. A click drops 5 pellets and the pond holds at most 40.
- **Scatter.** A click pushes every butterfly, dragonfly or firefly within 30 units away from it, harder the closer it is, and startles it for 1.6 seconds.
- **Same pond every time.** All placement uses a seeded mulberry32 generator, so the pond starts the same on every load and matches the terminal version.
- **Colour.** three.js colour management is off before the first colour is made, and the output is linear, so the colours in the code reach the shaders unchanged.

## Tech Stack

- [three.js](https://threejs.org/) r170, loaded as ES modules from jsDelivr through an import map
- WebGL 2 and GLSL
- `MediaRecorder` for video capture
- HTML and CSS, no framework and no build step
- Fonts: Chakra Petch and IBM Plex Mono from Google Fonts
- Node checks: three.js r170 (MIT), fetched into `checks/vendor/` and not committed

## Deployment

Served by the shared **threejs-sites** Cloudflare Worker at
**https://koipond.three.sudarshantechlabs.com**. A push to `main` does not deploy: after a change, redeploy from the `stl-edge` repo.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | None |
| Build command | (empty, there is no build) |
| Build output directory | `/` |

`_headers` adds the security headers. There is no `_redirects`: it is one page with no routes.

**Visit counter.** `functions/api/visits.js` is a Cloudflare Pages Function at `/api/visits` (GET reads, POST adds one). The page counts one visit per browser per day and shows the total in the top-left corner; while a recording is running the `● REC` line shares that corner. The count is stored in the shared D1 database `sudarshantechlabs-visits`, bound to the Pages project as `DB`, in the row `koipond`; the table creates itself. Without the binding, or on a local server, the counter simply stays hidden.

## License

MIT © 2026 Sudarshan Kishor Chaudhari (SudarshanTechLabs) — see [LICENSE](LICENSE).

---

## About

I'm Sudarshan Kishor Chaudhari, a Senior Quality Engineer, Test Automation specialist, and AI systems builder based in Bangkok, Thailand.

I have 13+ years of experience in software quality engineering, working across SaaS, fintech, gaming, web, mobile, cloud, and digital signage platforms. My background combines hands-on test automation with QA leadership, test strategy, CI/CD, release quality, production investigation, and cross-platform validation.

Alongside my professional QA career, I run [SudarshanTechLabs](https://sudarshantechlabs.com/), my independent engineering and product lab where I design, build, test, and ship software across Android, web, AI, cybersecurity, developer tooling, and cross-platform applications.

### What I work on

- ⚙️ **Quality Engineering & Test Automation** — Playwright, Selenium, Cypress, Appium, API testing, automation frameworks, end-to-end testing, CI/CD, release gates, GitHub Actions, risk-based testing, and production validation
- 🤖 **AI Systems & Automation** — AI agents, multi-agent orchestration, MCP servers, AI-assisted QA, prompt tooling, developer workflows, automation systems, and Claude Code plugins
- 📱 **Mobile & Cross-Platform Applications** — Android applications built with Kotlin and Jetpack Compose, Google Play releases, automated build and publishing pipelines, and cross-platform development spanning iOS, web, Windows, and macOS
- 🌐 **Web Applications & Platforms** — Full-stack applications using Next.js, TypeScript, Firebase, Cloudflare, REST APIs, and modern web infrastructure
- 🛠️ **Developer Tooling & CLI Engineering** — Rust, Python, TypeScript, CLI utilities, multi-repository tooling, build automation, release tooling, and engineering productivity systems
- 🛡️ **Cybersecurity & Observability** — Threat detection, log analysis, security auditing, vulnerability assessment, monitoring, and security-focused developer tools
- 📺 **Digital Signage & Device Platforms** — Content validation, playback testing, device compatibility, production investigation, monitoring, and QA across diverse hardware and operating-system environments

My work sits at the intersection of quality engineering, automation, AI, and software development. I approach products with a QA mindset from the beginning: understanding failure modes, designing for testability, automating repetitive work, and building release confidence into the engineering process.

Through SudarshanTechLabs, I also build products and tools from idea to production, covering architecture, development, testing, CI/CD, release automation, monitoring, and ongoing maintenance.

🌐 [sudarshantechlabs.com](https://sudarshantechlabs.com/) · 💼 [LinkedIn](https://linkedin.com/in/sudarshan-chaudhari) · 🐙 [GitHub](https://github.com/SUDARSHANCHAUDHARI) · ✉️ [sunny.sudarshan@gmail.com](mailto:sunny.sudarshan@gmail.com)
