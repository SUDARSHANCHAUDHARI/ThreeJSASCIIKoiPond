// Known-answer check for the pond simulation in ../index.html. It cuts the block between `// SIM-START` and
// `// SIM-END` out of the page itself, so it tests the code the page runs. Hand-worked answers:
// 1. rng(1) is deterministic and stays in 0..1; two ponds built from the same seed are identical after 300 steps.
// 2. A koi at (40, 40) with a pellet at (50, 50), 14.1 units away (inside PELLET_RANGE 28), wants heading pi/4 at
//    speed factor 1.7. With the pellet 29 units straight ahead (outside the range) it keeps its own course at 1.
// 3. A koi heading at a pellet 3 units ahead eats it within a second: the pellet is gone and eaten is 1.
// 4. A click 2 units left of a butterfly throws it to the right (vx > 20) and startles it for SCARE_TIME.
// 5. A click on the koi pond drops 5 pellets; MAX_PELLETS (40) caps the total.
// 6. All five koi patterns give colours inside 0..1, and kohaku, showa and ogon really differ.
// 7. Every animal emits points, and koi land in layer 0 (under the lily pads).
// Usage: node sim-check.mjs           (checks the page)
//        control: node control-sim.mjs (same check with the pellet range test removed; must fail)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
export const pageSim = () => {
  const html = readFileSync(here('../index.html'), 'utf8');
  const m = html.match(/\/\/ SIM-START[\s\S]*?\/\/ SIM-END/);
  assert.ok(m, 'SIM-START ... SIM-END block not found in index.html');
  return m[0];
};

const NAMES = ['rng', 'makeSim', 'stepSim', 'poke', 'koiDesire', 'koiColour', 'emit', 'ANIMALS', 'KOI_PATTERNS',
               'PELLET_RANGE', 'MAX_PELLETS', 'SCARE_TIME'];
const load = (code) => new Function(`${code}\nreturn { ${NAMES.join(', ')} };`)();
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;

function oneKoi(S, x, y, h) {
  const sim = S.makeSim('koi', 1, 1.5);
  const a = sim.agents[0];
  a.x = x; a.y = y; a.h = h;
  a.seg.forEach((s, k) => { s.x = x - Math.cos(h) * k * 0.8; s.y = y - Math.sin(h) * k * 0.8; });
  return { sim, a };
}

export function check(code) {
  const S = load(code);

  // 1. determinism
  const r1 = S.rng(1), r2 = S.rng(1);
  for (let i = 0; i < 1000; i++) { const v = r1(); assert.ok(v >= 0 && v < 1, `rng value ${v} outside 0..1`); assert.equal(v, r2()); }
  const p1 = S.makeSim('koi', 8, 1.6, 3), p2 = S.makeSim('koi', 8, 1.6, 3);
  for (let i = 0; i < 300; i++) { S.stepSim(p1, 1 / 30); S.stepSim(p2, 1 / 30); }
  assert.deepEqual(p1.agents.map((a) => [a.x, a.y]), p2.agents.map((a) => [a.x, a.y]), 'same seed gave different ponds');

  // 2. pellet in range wins, pellet out of range is ignored
  let { sim, a } = oneKoi(S, 40, 40, 0);
  sim.pellets.push({ x: 50, y: 50, age: 0 });
  let [h, sp] = S.koiDesire(a, sim);
  assert.ok(near(h, Math.PI / 4), `heading to an in-range pellet is ${h}, expected pi/4`);
  assert.equal(sp, 1.7, 'speed factor toward food');
  ({ sim, a } = oneKoi(S, 40, 40, 0));
  sim.pellets.push({ x: 40 + S.PELLET_RANGE + 1, y: 40, age: 0 });
  [h, sp] = S.koiDesire(a, sim);
  assert.equal(sp, 1, `a pellet ${S.PELLET_RANGE + 1} units away still pulled the koi (speed ${sp})`);

  // 3. eating
  ({ sim, a } = oneKoi(S, 40, 40, 0));
  sim.pellets.push({ x: 43, y: 40, age: 0 });
  for (let i = 0; i < 30 && sim.pellets.length; i++) S.stepSim(sim, 1 / 30);
  assert.equal(sim.pellets.length, 0, 'the koi did not eat the pellet 3 units ahead within a second');
  assert.equal(sim.eaten, 1, 'eaten count');

  // 4. scatter
  const b = S.makeSim('butterfly', 1, 1.5);
  Object.assign(b.agents[0], { x: 40, y: 40, vx: 0, vy: 0 });
  S.poke(b, 38, 40);
  assert.ok(b.agents[0].vx > 20, `butterfly vx after a click on its left is ${b.agents[0].vx}, expected > 20`);
  assert.equal(b.agents[0].scared, S.SCARE_TIME, 'startle time');

  // 5. feeding
  const f = S.makeSim('koi', 2, 1.5);
  assert.equal(S.poke(f, 30, 30), 'fed');
  assert.equal(f.pellets.length, 5, 'one click drops 5 pellets');
  for (let i = 0; i < 20; i++) S.poke(f, 30, 30);
  assert.equal(f.pellets.length, S.MAX_PELLETS, 'pellet cap');

  // 6. patterns
  const seen = {};
  for (const p of S.KOI_PATTERNS) {
    const cols = [];
    for (let u = 0; u <= 1; u += 0.05) for (let s = -1; s <= 1; s += 0.25) cols.push(S.koiColour(p, u, s, 12.3));
    for (const c of cols) for (const v of c) assert.ok(v >= 0 && v <= 1, `${p} colour ${c} outside 0..1`);
    seen[p] = JSON.stringify(cols);
  }
  assert.notEqual(seen.kohaku, seen.showa, 'kohaku and showa look the same');
  assert.notEqual(seen.kohaku, seen.ogon, 'kohaku and ogon look the same');

  // 7. every animal draws
  for (const animal of S.ANIMALS) {
    const s = S.makeSim(animal, 3, 1.5);
    S.stepSim(s, 0.5);
    const layers = [0, 0, 0];
    S.emit(s, (x, y, r, g, bl, size, layer) => { layers[layer]++; assert.ok(size > 0 && Number.isFinite(x + y + r + g + bl)); });
    assert.ok(layers[0] + layers[1] + layers[2] > 0, `${animal} drew nothing`);
    if (animal === 'koi') assert.ok(layers[0] > 300, `3 koi drew only ${layers[0]} points under the pads`);
  }
  return true;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  check(pageSim());
  console.log('sim-check passed: determinism, pellet range, eating, scatter, feeding cap, 5 patterns, all 4 animals draw');
}
