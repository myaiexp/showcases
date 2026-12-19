// Thermals models: glide physics, terrain seams, thermals, lanterns, the autopilot's flight
import { describe, expect, it } from 'vitest';
import { think } from '../packages/phaser/examples/thermals/autopilot.ts';
import { energy, launch, step, START_SPEED, type Glider } from '../packages/phaser/examples/thermals/flight.ts';
import {
  CHUNK,
  chunkHeights,
  heightAt,
  lanternsIn,
  liftAt,
  thermalsIn,
} from '../packages/phaser/examples/thermals/terrain.ts';

const DT = 1 / 60;

function fly(s: Glider, hold: (s: Glider) => boolean, seconds: number, lift = 0): Glider {
  let g = s;
  for (let i = 0; i < seconds / DT; i++) g = step(g, { hold: hold(g), lift }, DT);
  return g;
}

describe('flight', () => {
  it('level gliding sinks slowly', () => {
    // Keep the nose near level: dive while climbing, pull up while sinking.
    let g = launch(0, 0);
    g = { ...g, g: 0 };
    const y0 = g.y;
    g = fly(g, (s) => s.g < 0, 4);
    expect(g.y).toBeGreaterThan(y0 - 40);
    expect(g.y - y0).toBeLessThan(60);
    expect(g.v).toBeGreaterThan(150);
  });

  it('holding the dive gains speed and loses height', () => {
    const g0 = launch(0, 0);
    const g = fly(g0, () => true, 2);
    expect(g.v).toBeGreaterThan(g0.v + 80);
    expect(g.y).toBeGreaterThan(g0.y + 150);
  });

  it('pulling up trades speed for height', () => {
    const g0: Glider = { ...launch(0, 0), v: 420, g: 0.3 };
    const g = fly(g0, () => false, 2);
    expect(g.v).toBeLessThan(g0.v - 150);
    expect(Math.min(...[0, 0.5, 1, 1.5, 2].map((t) => fly(g0, () => false, t).y))).toBeLessThan(g0.y - 60);
  });

  it('stalls at low speed: the nose falls and the stall flag is set', () => {
    const g0: Glider = { ...launch(0, 0), v: 90, g: -0.3 };
    expect(fly(g0, () => false, 0.1).stalled).toBe(true);
    expect(fly(g0, () => false, 0.6).g).toBeGreaterThan(0);
  });

  it('a thermal lifts the glider, and the step is deterministic', () => {
    const a = fly(launch(0, 0), () => false, 1, 0);
    const b = fly(launch(0, 0), () => false, 1, 250);
    expect(b.y).toBeLessThan(a.y - 150);
    expect(fly(launch(0, 0), () => false, 1, 250)).toEqual(b);
  });

  it('total energy only falls without lift', () => {
    const g0 = launch(0, 0);
    expect(energy(fly(g0, (s) => s.g < 0.1, 3))).toBeLessThan(energy(g0));
  });
});

describe('terrain', () => {
  it('is deterministic per seed and differs between seeds', () => {
    expect(heightAt(1234.5, 3)).toBe(heightAt(1234.5, 3));
    expect(heightAt(5000, 3)).not.toBe(heightAt(5000, 4));
  });

  it('is continuous, including across chunk seams', () => {
    for (const seed of [1, 22, 977]) {
      for (let x = -200; x < 12000; x += 0.5) {
        expect(Math.abs(heightAt(x + 0.5, seed) - heightAt(x, seed))).toBeLessThan(4);
      }
    }
  });

  it('chunks share their seam samples and reproduce the height function', () => {
    const a = chunkHeights(7, 5, 16);
    const b = chunkHeights(8, 5, 16);
    expect(a[a.length - 1]).toBeCloseTo(b[0]!, 9);
    expect(a.length).toBe(CHUNK / 16 + 1);
    expect(a[3]).toBeCloseTo(heightAt(7 * CHUNK + 48, 5), 9);
  });

  it('stays inside the flying band far from the origin', () => {
    for (let x = 1e6; x < 1e6 + 5000; x += 7) {
      const h = heightAt(x, 9);
      expect(h).toBeGreaterThan(120);
      expect(h).toBeLessThan(480);
    }
  });
});

describe('thermals and lanterns', () => {
  it('thermalsIn is stable across window boundaries', () => {
    const all = thermalsIn(0, 12000, 11).map((t) => t.id);
    const pieces = [0, 3000, 6000, 9000].flatMap((x) => thermalsIn(x, x + 3000, 11).map((t) => t.id));
    expect(new Set(pieces)).toEqual(new Set(all));
    expect(all.length).toBeGreaterThan(5);
  });

  it('lift is strongest in the column centre, zero outside, fading near the top', () => {
    const [t] = thermalsIn(0, 1500, 11);
    expect(t).toBeDefined();
    const mid = liftAt([t!], t!.x, 0);
    expect(mid).toBeGreaterThan(200);
    expect(liftAt([t!], t!.x + t!.halfWidth * 0.6, 0)).toBeLessThan(mid);
    expect(liftAt([t!], t!.x + t!.halfWidth + 1, 0)).toBe(0);
    expect(liftAt([t!], t!.x, t!.top + 10)).toBeLessThan(mid / 4);
  });

  it('lanterns hang above the ground', () => {
    const ls = lanternsIn(0, 8000, 4);
    expect(ls.length).toBeGreaterThan(8);
    for (const l of ls) expect(l.y).toBeLessThan(heightAt(l.x, 4) - 60);
    expect(new Set(ls.map((l) => l.id)).size).toBe(ls.length);
  });
});

describe('autopilot', () => {
  it('flies a good while, then comes down', () => {
    const times: number[] = [];
    for (const seed of [13, 7932, 15851, 23770, 31689, 39608]) {
      let s = launch(0, -40);
      let t = 0;
      while (t < 400 && s.y + 8 < heightAt(s.x, seed)) {
        const lift = liftAt(thermalsIn(s.x - 5, s.x + 5, seed), s.x, s.y);
        s = step(s, { hold: think({ glider: s, seed, startX: 0, t, lift }).hold, lift }, DT);
        t += DT;
      }
      times.push(t);
    }
    times.sort((a, b) => a - b);
    expect(times[3]!).toBeGreaterThan(20);
    expect(times[5]!).toBeLessThan(300);
    expect(START_SPEED).toBeGreaterThan(0);
  });
});
