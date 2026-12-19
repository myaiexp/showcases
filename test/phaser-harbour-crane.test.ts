// Harbour Crane model: pendulum, landing prediction, scoring, wind, autopilot
import { describe, expect, it } from 'vitest';
import {
  CLEAN_PX,
  GRAVITY,
  aimError,
  dropScore,
  fallTime,
  hash01,
  landingX,
  pendulumState,
  pendulumX,
  predictLanding,
  swingAmp,
  windAt,
} from '../packages/phaser/examples/harbour-crane/swing.ts';

/** A stepped (semi-implicit Euler) pendulum released at rest at angle th0, sampled at `t`. */
function steppedAngle(len: number, th0: number, t: number): { th: number; w: number } {
  const dt = 1e-4;
  let th = th0;
  let w = 0;
  for (let i = 0; i < Math.round(t / dt); i++) {
    w += (-GRAVITY / len) * Math.sin(th) * dt;
    th += w * dt;
  }
  return { th, w };
}

describe('pendulum', () => {
  const len = 110;
  const amp = 0.4;
  it('follows a stepped simulation within 4px', () => {
    for (const t of [0.3, 0.9, 1.7, 2.6, 3.5]) {
      const sim = steppedAngle(len, amp, t);
      expect(Math.abs(pendulumX(t, len, amp, 0) - len * Math.sin(sim.th))).toBeLessThan(4);
    }
  });
});

describe('landing prediction', () => {
  const len = 110;
  const amp = 0.4;
  const groundY = 150;
  it('is within 4px of a stepped pendulum released and left to fall', () => {
    for (const release of [0.4, 0.8, 1.3, 1.9, 2.4]) {
      const sim = steppedAngle(len, amp, release);
      // The same release in the world: the pivot at the origin, ballistic flight stepped to the ground.
      let s = { x: len * Math.sin(sim.th), y: len * Math.cos(sim.th), vx: len * Math.cos(sim.th) * sim.w, vy: -len * Math.sin(sim.th) * sim.w };
      const predicted = predictLanding(s, groundY);
      const dt = 1e-4;
      while (s.y < groundY) s = { x: s.x + s.vx * dt, y: s.y + s.vy * dt, vx: s.vx, vy: s.vy + GRAVITY * dt };
      expect(Math.abs(predicted - s.x)).toBeLessThan(4);
    }
  });
  it('uses the analytic pendulum state too', () => {
    const s = pendulumState(1.1, len, amp, 0);
    const t = fallTime(s, groundY);
    expect(t).toBeGreaterThan(0);
    expect(landingX(s, t)).toBeCloseTo(predictLanding(s, groundY), 9);
  });
  it('has no fall time once at or below the ground', () => {
    expect(fallTime({ x: 0, y: 200, vx: 0, vy: 0 }, 150)).toBe(0);
  });
});

describe('drop scoring', () => {
  it('grows the combo on clean drops and pays a rising bonus', () => {
    let combo = 0;
    const points: number[] = [];
    for (let i = 0; i < 3; i++) {
      const r = dropScore(CLEAN_PX - 1, combo);
      expect(r.clean).toBe(true);
      combo = r.combo;
      points.push(r.points);
    }
    expect(combo).toBe(3);
    expect(points).toEqual([2, 3, 4]);
  });
  it('resets the combo on a sloppy drop, which still counts one', () => {
    const r = dropScore(CLEAN_PX + 4, 4);
    expect(r).toEqual({ points: 1, combo: 0, clean: false });
  });
  it('caps the bonus', () => {
    expect(dropScore(0, 40).points).toBe(6);
  });
  it('treats offsets either side alike', () => {
    expect(dropScore(-3, 0).clean).toBe(true);
    expect(dropScore(-CLEAN_PX - 1, 0).clean).toBe(false);
  });
});

describe('wind', () => {
  it('is calm below ten containers and rises every ten', () => {
    for (let n = 0; n < 10; n++) expect(windAt(n)).toBe(0);
    expect(windAt(10)).toBeGreaterThan(0);
    expect(windAt(20)).toBeGreaterThan(windAt(10));
    expect(windAt(30)).toBeGreaterThan(windAt(20));
    expect(windAt(500)).toBe(1);
  });
  it('widens the swing with the wind', () => {
    expect(swingAmp(25)).toBeGreaterThan(swingAmp(5));
  });
});

describe('autopilot error', () => {
  it('is deterministic, bounded and grows with the stack', () => {
    expect(aimError(7, 3)).toBe(aimError(7, 3));
    for (let n = 0; n < 60; n++) expect(Math.abs(aimError(3, n))).toBeLessThanOrEqual(48);
    const spread = (from: number): number => {
      let s = 0;
      for (let k = 0; k < 200; k++) s += Math.abs(aimError(k, from));
      return s / 200;
    };
    expect(spread(30)).toBeGreaterThan(spread(0));
    expect(hash01(1, 2)).toBeGreaterThanOrEqual(0);
    expect(hash01(1, 2)).toBeLessThan(1);
  });
});
