// Hanging mobile: the generated tree balances, its links are sound and a short simulation holds together
import { describe, expect, it } from 'vitest';
import { dragTo, fitRig, layoutFit, MAX_SCALE, grab, hang, maxStrain, pickLeaf, release, step, type Grab, type Mobile } from '../packages/pts/examples/hanging-mobile/mobile.ts';
import { Polygon } from 'pts';
import { placeShape } from '../packages/pts/examples/hanging-mobile/shapes.ts';
import { generateRig, type Rig } from '../packages/pts/examples/hanging-mobile/rig.ts';
import { frameOf } from '../packages/pts/examples/hanging-mobile/scene.ts';
import { createScript } from '../packages/pts/examples/hanging-mobile/script.ts';

const SEEDS = Array.from({ length: 40 }, (_, i) => i * 37 + 3);

function build(seed: number, w = 560, h = 320): Mobile {
  const rig = generateRig(seed);
  return hang(rig, fitRig(rig, w, h, 16, 28), w, h);
}

/** Weight-times-arm on each side of a pivot: the hanger and pivot sit on the axis and add nothing. */
function torque(rig: Rig, r: Rig['rods'][number]): number {
  const mass = (i: number): number => rig.particles[i]!.mass;
  // The mass hanging from an end is everything below it: the rig's own links say what that is.
  const below = (end: number): number => {
    const seen = new Set<number>([end]);
    const out: number[] = [end];
    for (let k = 0; k < out.length; k++) {
      for (const [a, b, kind] of rig.links) {
        // Only strings lead down; rod links stay within their rod, so follow strings from an end,
        // then every link of the rod found at the string's far end.
        if (kind === 'string' && a === out[k] && !seen.has(b)) {
          seen.add(b);
          out.push(b);
        } else if (kind === 'rod' && !seen.has(b) && seen.has(a) && a !== r.pivot && rig.rods.some((q) => q.hanger === a)) {
          seen.add(b);
          out.push(b);
        }
      }
    }
    return out.reduce((s, i) => s + mass(i), 0);
  };
  return below(r.left) * r.armLeft - below(r.right) * r.armRight;
}

describe('rig generation', () => {
  it('has depth 3 at most: 7 rods when every branch continues, and a hook at index 0', () => {
    for (const seed of SEEDS) {
      const rig = generateRig(seed);
      expect(rig.hook).toBe(0);
      expect(rig.rods.length).toBeGreaterThanOrEqual(3);
      expect(rig.rods.length).toBeLessThanOrEqual(7);
      expect(Math.max(...rig.rods.map((r) => r.level))).toBeLessThanOrEqual(3);
    }
  });

  it('is repeatable for a seed and differs between seeds', () => {
    expect(generateRig(5).particles).toEqual(generateRig(5).particles);
    expect(generateRig(5).particles).not.toEqual(generateRig(6).particles);
  });

  it('balances every rod: the torques of the two subtrees about the pivot cancel', () => {
    for (const seed of SEEDS) {
      const rig = generateRig(seed);
      for (const r of rig.rods) {
        const total = torque(rig, r);
        const scale = Math.max(r.armLeft, r.armRight) * 8;
        expect(Math.abs(total) / scale, `seed ${seed}`).toBeLessThan(1e-6);
      }
    }
  });

  it('keeps every arm, link and string a positive length', () => {
    for (const seed of SEEDS) {
      const rig = generateRig(seed);
      for (const r of rig.rods) expect(Math.min(r.armLeft, r.armRight)).toBeGreaterThan(0);
      for (const [a, b] of rig.links) {
        const d = Math.hypot(rig.particles[a]!.x - rig.particles[b]!.x, rig.particles[a]!.y - rig.particles[b]!.y);
        expect(d, `seed ${seed} link ${a}-${b}`).toBeGreaterThan(0.01);
      }
    }
  });

  it('includes lopsided rods, so the heavy ratios are exercised', () => {
    let worst = 1;
    for (const seed of SEEDS) {
      for (const r of generateRig(seed).rods) worst = Math.min(worst, Math.min(r.armLeft, r.armRight) / (r.armLeft + r.armRight));
    }
    expect(worst).toBeLessThan(0.2);
  });
});

describe('fitting', () => {
  it.each([[340, 320], [390, 640], [560, 320], [1200, 720], [320, 200]])('stays inside a %i x %i space', (w, h) => {
    for (const seed of SEEDS.slice(0, 12)) {
      const m = build(seed, w, h);
      for (const p of m.ps) {
        expect(p.x).toBeGreaterThan(0);
        expect(p.x).toBeLessThan(w);
        expect(p.y).toBeGreaterThanOrEqual(0);
        expect(p.y + m.fit.sx * (m.rig.shapeDrop - m.rig.drop)).toBeLessThanOrEqual(h + 1);
      }
    }
  });
});

describe('fitting at the full view and across a resize', { timeout: 60000 }, () => {
  it('caps the scale, so a big space does not blow the rods up', () => {
    for (const seed of SEEDS.slice(0, 12)) {
      const rig = generateRig(seed);
      expect(fitRig(rig, 1130, 700, 26, 76).sx).toBeLessThanOrEqual(MAX_SCALE);
    }
  });

  it('keeps a phone mobile inside the width with swing room and uses the height', () => {
    for (const seed of SEEDS.slice(0, 12)) {
      const rig = generateRig(seed);
      const f = fitRig(rig, 354, 640, 82, 124);
      expect(f.ox + rig.minX * f.sx).toBeGreaterThan(354 * 0.1);
      expect(f.ox + rig.maxX * f.sx).toBeLessThan(354 * 0.9);
      expect(f.oy + rig.shapeDrop * f.sy).toBeGreaterThan(640 * 0.6);
    }
  });

  it('a mobile rebuilt after a card-to-full resize is sound: links at rest length, whole mobile in the space', () => {
    for (const seed of SEEDS.slice(0, 8)) {
      const small = build(seed, 560, 320);
      for (let i = 0; i < 120; i++) step(small, 1000 / 60, 1);
      const [w, h] = [1165, 700];
      const rig = generateRig(seed);
      const m = hang(rig, fitRig(rig, w - 36, h, 26, 76), w, h);
      expect(maxStrain(m)).toBeLessThan(1e-9);
      expect(m.fit.sx).toBeLessThanOrEqual(MAX_SCALE);
      for (const p of m.ps) {
        expect(p.x).toBeGreaterThan(w * 0.1);
        expect(p.x).toBeLessThan(w * 0.9);
      }
      expect(m.ps[0]!.y + m.fit.sy * m.rig.shapeDrop).toBeLessThan(h);
      let strain = 0;
      for (let i = 0; i < 20 * 60; i++) {
        step(m, 1000 / 60, 1);
        if (i % 30 === 0) strain = Math.max(strain, maxStrain(m));
      }
      expect(strain, `seed ${seed}`).toBeLessThan(0.05);
    }
  });
});

describe('simulation', { timeout: 60000 }, () => {
  const run = (m: Mobile, seconds: number, breeze: number): void => {
    for (let i = 0; i < seconds * 60; i++) step(m, 1000 / 60, breeze);
  };

  it('hangs still when nothing moves it: no sag, no drift (balanced rods stay level)', () => {
    for (const seed of SEEDS.slice(0, 24)) {
      const m = build(seed);
      const start = m.ps.map((p) => ({ x: p.x, y: p.y }));
      run(m, 6, 0);
      const drift = Math.max(...m.ps.map((p, i) => Math.hypot(p.x - start[i]!.x, p.y - start[i]!.y)));
      expect(drift, `seed ${seed}`).toBeLessThan(m.fit.sx * 0.03);
    }
  });

  it('stays stable under a breeze: finite, hook fixed, tree below the hook, links near their length', () => {
    for (const seed of SEEDS.slice(0, 14)) {
      const m = build(seed);
      const hook = [m.ps[0]!.x, m.ps[0]!.y];
      let strain = 0;
      for (let i = 0; i < 20 * 60; i++) {
        step(m, 1000 / 60, 1);
        if (i % 30 === 0) strain = Math.max(strain, maxStrain(m));
      }
      for (const p of m.ps) {
        expect(Number.isFinite(p.x) && Number.isFinite(p.y), `seed ${seed}`).toBe(true);
        expect(p.y).toBeGreaterThanOrEqual(hook[1]! - 1);
      }
      expect([m.ps[0]!.x, m.ps[0]!.y]).toEqual(hook);
      expect(strain, `seed ${seed}`).toBeLessThan(0.03);
    }
  });

  it('survives a hard grab, a fling and a pointer gale, then settles', () => {
    for (const seed of SEEDS.slice(0, 14)) {
      const m = build(seed);
      run(m, 1, 0.5);
      const g = grab(m, 0);
      for (let i = 0; i < 90; i++) {
        dragTo(m, g, m.ps[0]!.x + 500 * Math.sin(i / 8), m.ps[0]!.y + 400, 1000 / 60);
        step(m, 1000 / 60, 0.3);
      }
      release(g);
      let strain = 0;
      for (let i = 0; i < 15 * 60; i++) {
        step(m, 1000 / 60, 0, { x: m.ps[3]!.x, y: m.ps[3]!.y, vx: 2500 * Math.sin(i / 5), vy: 0 }, 120);
        if (i % 30 === 0) strain = Math.max(strain, maxStrain(m));
      }
      for (const p of m.ps) expect(Number.isFinite(p.x) && Number.isFinite(p.y), `seed ${seed}`).toBe(true);
      expect(strain, `seed ${seed}`).toBeLessThan(0.15);
    }
  });
});

describe('shapes', () => {
  it.each(['disc', 'moon', 'drop', 'petal'] as const)('%s hangs below its knot and turns with the string', (kind) => {
    const down = placeShape(kind, [100, 50], Math.PI / 2, 10);
    expect(down.length).toBeGreaterThan(8);
    expect(Math.min(...down.map((p) => p.y))).toBeGreaterThanOrEqual(49.9);
    expect(Math.abs(Polygon.area(down))).toBeGreaterThan(50);
    // Swung a quarter turn to the right, it hangs along +x instead of +y.
    const side = placeShape(kind, [100, 50], 0, 10);
    expect(Math.max(...side.map((p) => p.x))).toBeGreaterThan(110);
    expect(Math.abs(Polygon.area(side))).toBeCloseTo(Math.abs(Polygon.area(down)), 3);
  });
});

/** The loop main.ts runs each frame (script hand, grab, breeze, pointer wind, step), minus drawing. */
function unattended(w: number, h: number, preview: boolean, number: number, seconds: number) {
  const rig = generateRig(number * 7 + 5);
  const m = hang(rig, layoutFit(rig, w, h, preview), w, h);
  const script = createScript();
  const ms = 1000 / 60;
  let frame = frameOf(m);
  let held: Grab | null = null;
  let last: { x: number; y: number } | null = null;
  let [vx, vy] = [0, 0];
  const out = { maxTilt: 0, calm: 0, minX: Infinity, maxX: -Infinity, maxY: -Infinity, closest: Infinity };
  const frames = seconds * 60;
  for (let i = 0; i < frames; i++) {
    const hand = script.tick(ms, { width: w, height: h, hook: m.ps[m.rig.hook]!, centres: frame.centres, reach: m.reach, strings: m.strings, scale: m.fit.sx });
    const k = 1 - Math.exp(-ms / 70);
    if (last) {
      vx += ((hand.x - last.x) / (ms / 1000) - vx) * k;
      vy += ((hand.y - last.y) / (ms / 1000) - vy) * k;
    }
    last = { x: hand.x, y: hand.y };
    if (hand.down && !held) {
      const j = pickLeaf(m, frame.centres, hand.x, hand.y);
      if (j >= 0) held = grab(m, j, hand.x, hand.y);
    }
    if (held && !hand.down) {
      release(held);
      held = null;
    }
    if (held) dragTo(m, held, hand.x, hand.y, ms);
    step(m, ms, 1, held ? undefined : { x: hand.x, y: hand.y, vx, vy }, Math.min(110, Math.max(50, Math.min(w, h) * 0.2)));
    frame = frameOf(m);

    let tilt = 0;
    for (const r of m.rig.rods) {
      const a = m.ps[r.left]!;
      const b = m.ps[r.right]!;
      tilt = Math.max(tilt, (Math.abs(Math.atan2(b.y - a.y, b.x - a.x)) * 180) / Math.PI);
    }
    out.maxTilt = Math.max(out.maxTilt, tilt);
    if (tilt < 15) out.calm++;
    for (const o of frame.outlines) {
      for (const p of o) [out.minX, out.maxX, out.maxY] = [Math.min(out.minX, p.x), Math.max(out.maxX, p.x), Math.max(out.maxY, p.y)];
    }
    // Centre distance over the pair's summed size: about 0.6 at rest, below 0.1 means the shapes sit on each other.
    frame.centres.forEach((c, a) => {
      for (let b = a + 1; b < frame.centres.length; b++) {
        const d = c.$subtract(frame.centres[b]!).magnitude() / ((m.rig.leaves[a]!.size + m.rig.leaves[b]!.size) * m.fit.sx);
        out.closest = Math.min(out.closest, d);
      }
    });
  }
  return { ...out, calm: out.calm / frames };
}

describe('unattended, as the card and the opening script run it', { timeout: 120000 }, () => {
  it.each([
    ['full view', 1165, 700, false],
    ['phone', 358, 600, false],
    ['card', 560, 320, true],
  ] as const)('%s: rods stay near level, shapes stay apart and inside the space for 30 s', (_name, w, h, preview) => {
    for (const number of [14, 15, 16]) {
      const r = unattended(w, h, preview, number, 30);
      expect(r.calm, `mobile ${number}`).toBeGreaterThan(0.9);
      expect(r.maxTilt, `mobile ${number}`).toBeLessThan(45);
      expect(r.closest, `mobile ${number}`).toBeGreaterThan(0.1);
      expect(r.minX, `mobile ${number}`).toBeGreaterThan(8);
      expect(r.maxX, `mobile ${number}`).toBeLessThan(w - 8);
      expect(r.maxY, `mobile ${number}`).toBeLessThan(h);
    }
  });
});
