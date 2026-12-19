// Starfall models: storm, shader formula on the CPU, live window, hits, autopilot
import { describe, expect, it } from 'vitest';
import { Autopilot } from '../packages/phaser/examples/starfall/autopilot.ts';
import { ALPHA_PERIOD, memberOf } from '../packages/phaser/examples/starfall/members.ts';
import { Run } from '../packages/phaser/examples/starfall/run.ts';
import { LiveWindow, grazes, hits, near, posAt, shaderAnimate, visibleAt } from '../packages/phaser/examples/starfall/sparks.ts';
import { FIELD, STORM_MS, buildStorm, type Spark } from '../packages/phaser/examples/starfall/storm.ts';
import { COMET_R, GRAZE_R } from '../packages/phaser/examples/starfall/types.ts';

const storm = buildStorm(7);
const P = { x: 0, y: 0 };

describe('starfall storm', () => {
  it('is deterministic for a seed and differs between seeds', () => {
    expect(buildStorm(7).sparks).toEqual(storm.sparks);
    expect(buildStorm(8).sparks.length).not.toBe(storm.sparks.length);
  });

  it('holds tens of thousands of sparks, sorted by spawn, inside the storm', () => {
    expect(storm.sparks.length).toBeGreaterThan(20_000);
    for (let i = 1; i < storm.sparks.length; i++) expect(storm.sparks[i]!.c).toBeGreaterThanOrEqual(storm.sparks[i - 1]!.c);
    expect(storm.sparks[0]!.c).toBeGreaterThanOrEqual(0);
    expect(storm.sparks.at(-1)!.c).toBeLessThanOrEqual(STORM_MS);
    expect(storm.peakLive).toBeGreaterThan(200);
  });

  it('ramps: the last tenth is much denser than the first', () => {
    const count = (a: number, b: number): number => storm.sparks.filter((s) => s.c >= a && s.c < b).length;
    expect(count(100_000, 120_000)).toBeGreaterThan(count(0, 20_000) * 8);
  });
});

describe('starfall shader formula', () => {
  it('posAt equals base + amplitude * ((t - creation) / duration) for built members', () => {
    for (const s of storm.sparks.filter((_, i) => i % 97 === 0)) {
      const m = memberOf(s, 0.45);
      expect(m.creationTime).toBe(s.c - ALPHA_PERIOD / 2);
      for (const t of [s.c - 3000, s.c, s.c + 700, s.c + s.dur / 2, s.c + s.dur]) {
        posAt(s, t, P);
        // The GPU works in float32: allow its rounding.
        expect(shaderAnimate(m.x, m.creationTime, t)).toBeCloseTo(P.x, 1);
        expect(shaderAnimate(m.y, m.creationTime, t)).toBeCloseTo(P.y, 1);
        expect(P.x).toBeCloseTo(s.x + s.ax * ((t - s.c) / s.dur), 6);
      }
    }
  });

  it('makes x and y non-looping, non-yoyo Linear animations with no delay', () => {
    const m = memberOf(storm.sparks[0]!, 0.45);
    for (const a of [m.x, m.y]) {
      expect(a).toMatchObject({ ease: 'Linear', loop: false, yoyo: false, delay: 0 });
    }
  });

  it('draws a spark from its spawn on and nothing before, for any lead inside the storm', () => {
    expect(ALPHA_PERIOD / 2).toBeGreaterThan(STORM_MS + 10_000);
    for (const s of storm.sparks.filter((_, i) => i % 211 === 0)) {
      const m = memberOf(s, 0.45);
      const alpha = (t: number): number => shaderAnimate(m.alpha, m.creationTime, t);
      for (const t of [0, s.c - 60_000, s.c - 1, s.c - 0.01]) {
        if (t >= 0 && t < s.c) {
          expect(alpha(t)).toBeLessThanOrEqual(0);
          expect(visibleAt(s, t)).toBe(false);
        }
      }
      for (const t of [s.c, s.c + 1, s.c + 1000, s.c + s.dur, s.c + 60_000]) {
        expect(alpha(t)).toBeGreaterThanOrEqual(0.99);
        expect(alpha(t)).toBeLessThanOrEqual(1);
        expect(visibleAt(s, t)).toBe(true);
      }
    }
  });

  it('puts a spark at its spawn point at its spawn time despite the shifted creationTime', () => {
    for (const s of storm.sparks.filter((_, i) => i % 53 === 0)) {
      const m = memberOf(s, 0.45);
      expect(Math.abs(shaderAnimate(m.x, m.creationTime, s.c) - s.x)).toBeLessThan(0.05);
      expect(Math.abs(shaderAnimate(m.y, m.creationTime, s.c) - s.y)).toBeLessThan(0.05);
    }
  });
});

describe('starfall live window', () => {
  it('holds exactly the sparks that are alive at each time', () => {
    const win = new LiveWindow(storm.sparks, storm.peakLive);
    for (let t = 0; t <= STORM_MS + 13_000; t += 997) {
      win.update(t);
      const want = storm.sparks.flatMap((s, i) => (s.c <= t && t < s.c + s.dur ? [i] : []));
      const got = [...win.live.subarray(0, win.n)].sort((a, b) => a - b);
      expect(got).toEqual(want);
    }
  });

  it('survives a jump forward and a reset', () => {
    const win = new LiveWindow(storm.sparks, storm.peakLive);
    win.update(30_000);
    win.update(95_300);
    const want = storm.sparks.filter((s) => s.c <= 95_300 && 95_300 < s.c + s.dur).length;
    expect(win.n).toBe(want);
    win.reset();
    win.update(0);
    expect(win.n).toBe(storm.sparks.filter((s) => s.c <= 0 && 0 < s.c + s.dur).length);
  });

  it('never holds more than the live count, however big the storm', () => {
    const win = new LiveWindow(storm.sparks, storm.peakLive);
    let most = 0;
    for (let t = 0; t <= STORM_MS; t += 250) {
      win.update(t);
      most = Math.max(most, win.n);
    }
    expect(most).toBeLessThanOrEqual(storm.peakLive);
    expect(most).toBeLessThan(storm.sparks.length / 5);
  });
});

describe('starfall hits and grazes', () => {
  /** A one-column curtain: sparks falling straight down at x = 300, one every 50 ms. */
  const column = (): Spark[] =>
    Array.from({ length: 400 }, (_, i) => ({ c: i * 50, x: 300, y: -100, ax: 0, ay: 1000, dur: 5000, size: 1, frame: 0 }));

  it('hits a comet standing still in a curtain', () => {
    const sparks = column();
    const win = new LiveWindow(sparks, 400);
    let hit = false;
    for (let t = 0; t < 8000 && !hit; t += 16) {
      win.update(t);
      hit = hits(sparks, win, t, 300, 400, COMET_R) > 0;
    }
    expect(hit).toBe(true);
  });

  it('does not hit a comet standing outside the curtain, but grazes it once per spark', () => {
    const sparks = column();
    const win = new LiveWindow(sparks, 400);
    const seen = new Uint8Array(sparks.length);
    const at = { x: 0, y: 0 };
    let touched = 0;
    let grazed = 0;
    for (let t = 0; t < 8000; t += 16) {
      win.update(t);
      touched += hits(sparks, win, t, 320, 400, COMET_R);
      grazed += grazes(sparks, win, t, 320, 400, GRAZE_R, COMET_R, seen, at);
    }
    expect(touched).toBe(0);
    expect(grazed).toBeGreaterThan(0);
    expect(grazed).toBeLessThanOrEqual(sparks.length);
    expect(at.x).toBeCloseTo(300, 3);
  });

  it('finds the sparks near a point', () => {
    const sparks = column();
    const win = new LiveWindow(sparks, 400);
    win.update(2000);
    const out = new Int32Array(64);
    const n = near(sparks, win, 2000, 300, 100, 60, out);
    expect(n).toBeGreaterThan(0);
    for (let i = 0; i < n; i++) {
      posAt(sparks[out[i]!]!, 2000, P);
      expect(Math.abs(P.y - 100)).toBeLessThan(60);
    }
  });
});

describe('starfall run', () => {
  it('costs a shield per hit, grants invulnerability, ends on the third hit', () => {
    const run = new Run();
    expect(run.hit()).toBe(true);
    expect(run.hit()).toBe(false);
    run.tick(2000);
    expect(run.hit()).toBe(true);
    run.tick(2000);
    expect(run.dead).toBe(false);
    expect(run.hit()).toBe(true);
    expect(run.dead).toBe(true);
  });

  it('scores survival, grazes and a clear bonus that counts the shields left', () => {
    const run = new Run();
    run.graze(4);
    expect(run.score(10_000)).toBe(100 + 100);
    const before = run.score(STORM_MS);
    run.cleared = true;
    expect(run.score(STORM_MS)).toBeGreaterThan(before + 2500);
  });
});

describe('starfall autopilot', () => {
  it('survives a good while, grazes, and stays in the field', () => {
    const win = new LiveWindow(storm.sparks, storm.peakLive);
    const seen = new Uint8Array(storm.sparks.length);
    const pilot = new Autopilot();
    const run = new Run();
    const at = { x: 0, y: 0 };
    let x = FIELD.w / 2;
    let y = FIELD.h * 0.8;
    let t = 0;
    const dt = 1 / 60;
    while (t < 20_000 && !run.dead) {
      t += dt * 1000;
      win.update(t);
      run.tick(dt * 1000);
      const i = pilot.think({ x, y, t, dt, sparks: storm.sparks, win });
      x += i.dx;
      y += i.dy;
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(FIELD.w);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(FIELD.h);
      if (hits(storm.sparks, win, t, x, y, COMET_R) > 0) run.hit();
      run.graze(grazes(storm.sparks, win, t, x, y, GRAZE_R, COMET_R, seen, at));
    }
    expect(run.dead).toBe(false);
    expect(run.grazes).toBeGreaterThan(3);
  });
});
