// Tests for the checkout-lines model, floor geometry, playback clock and frame maths
import { describe, expect, it } from 'vitest';
import { CURVE_SEEDS } from '../packages/d3/examples/checkout-lines/data.ts';
import { computeFrame } from '../packages/d3/examples/checkout-lines/frame.ts';
import { makeFloor, makePool, place } from '../packages/d3/examples/checkout-lines/place.ts';
import { createClock } from '../packages/d3/examples/checkout-lines/playback.ts';
import {
  MEAN_SERVICE,
  arrivals,
  meanWait,
  peakOccupancy,
  rateFor,
  simulate,
  waitCurve,
  type Mode,
} from '../packages/d3/examples/checkout-lines/queue.ts';
import { HORIZON, buildRun } from '../packages/d3/examples/checkout-lines/run.ts';

const SEED = 23;
const TILLS = 4;
const modes: Mode[] = ['lines', 'snake'];
const afternoon = (rho: number, seed = SEED) => arrivals(seed, rateFor(rho, TILLS), HORIZON);

describe('arrivals', () => {
  it('is deterministic for a seed and differs for another', () => {
    expect(afternoon(0.85)).toEqual(afternoon(0.85));
    expect(afternoon(0.85, SEED + 1).at).not.toEqual(afternoon(0.85).at);
  });

  it('is ascending, inside the horizon, at about the requested rate', () => {
    const a = afternoon(0.85);
    expect(a.at.length).toBe(a.service.length);
    expect(a.at.every((t, i) => t <= HORIZON && (i === 0 || t >= (a.at[i - 1] ?? 0)))).toBe(true);
    const expected = rateFor(0.85, TILLS) * HORIZON;
    expect(a.at.length).toBeGreaterThan(expected * 0.8);
    expect(a.at.length).toBeLessThan(expected * 1.2);
  });

  it('draws baskets around the mean time', () => {
    const long = arrivals(SEED, 3, 4000);
    const mean = long.service.reduce((s, x) => s + x, 0) / long.service.length;
    expect(mean).toBeGreaterThan(MEAN_SERVICE * 0.9);
    expect(mean).toBeLessThan(MEAN_SERVICE * 1.1);
  });

  it('gives the same customers at a higher rate, only closer together', () => {
    const slow = afternoon(0.6);
    const fast = afternoon(0.9);
    expect(fast.service.slice(0, slow.service.length)).toEqual(slow.service);
    expect(fast.at.length).toBeGreaterThan(slow.at.length);
  });
});

describe('simulate', () => {
  for (const mode of modes) {
    describe(mode, () => {
      const a = afternoon(0.85);
      const s = simulate(a, TILLS, mode);

      it('is deterministic', () => {
        expect(simulate(a, TILLS, mode)).toEqual(s);
      });

      it('serves every customer once, never before they arrive or on a missing till', () => {
        expect(s.start.length).toBe(a.at.length);
        for (let i = 0; i < a.at.length; i++) {
          expect(s.start[i]).toBeGreaterThanOrEqual(a.at[i] ?? 0);
          expect((s.end[i] ?? 0) - (s.start[i] ?? 0)).toBeCloseTo(a.service[i] ?? 0, 9);
          expect(s.wait[i]).toBeCloseTo((s.start[i] ?? 0) - (a.at[i] ?? 0), 9);
          expect(s.till[i]).toBeGreaterThanOrEqual(0);
          expect(s.till[i]).toBeLessThan(TILLS);
        }
      });

      it('never has two customers at one till at once', () => {
        for (let till = 0; till < TILLS; till++) {
          const mine = s.till.flatMap((t, i) => (t === till ? [i] : []));
          for (let k = 1; k < mine.length; k++) {
            expect(s.start[mine[k] ?? 0]).toBeGreaterThanOrEqual(s.end[mine[k - 1] ?? 0] ?? 0);
          }
        }
      });
    });
  }

  it('serves the single snake queue in arrival order', () => {
    const s = simulate(afternoon(0.9), TILLS, 'snake');
    for (let i = 1; i < s.start.length; i++) expect(s.start[i]).toBeGreaterThanOrEqual(s.start[i - 1] ?? 0);
  });

  it('never keeps a snake customer waiting while a till sits idle', () => {
    const a = afternoon(0.9);
    const s = simulate(a, TILLS, 'snake');
    for (let i = 0; i < a.at.length; i++) {
      if ((s.wait[i] ?? 0) < 1e-9) continue;
      const idle = s.till.some((_, j) => j < i && s.till[j] === s.till[i] && (s.end[j] ?? 0) <= (s.start[i] ?? 0));
      expect(idle).toBe(true);
      for (let t = 0; t < TILLS; t++) {
        const lastEnd = Math.max(0, ...s.end.filter((_, j) => j < i && s.till[j] === t));
        expect(lastEnd).toBeGreaterThanOrEqual((s.start[i] ?? 0) - 1e-9);
      }
    }
  });

  it('puts each line customer in the line with the fewest people, ties to the lowest till', () => {
    const a = afternoon(0.85);
    const s = simulate(a, TILLS, 'lines');
    for (let i = 0; i < a.at.length; i++) {
      const at = a.at[i] ?? 0;
      const people = (t: number) => s.till.filter((tt, j) => j < i && tt === t && (s.end[j] ?? 0) > at).length;
      const mine = people(s.till[i] ?? 0);
      for (let t = 0; t < TILLS; t++) {
        expect(mine).toBeLessThanOrEqual(people(t));
        if (t < (s.till[i] ?? 0)) expect(people(t)).toBeGreaterThan(mine);
      }
    }
  });

  it('is faster with one queue than with a line per till across many afternoons, and clearly so at 85%', () => {
    const seeds = Array.from({ length: 12 }, (_, k) => k + 1);
    const mean = (rho: number, mode: Mode) =>
      seeds.reduce((sum, seed) => sum + meanWait(simulate(afternoon(rho, seed), TILLS, mode)), 0) / seeds.length;
    for (const rho of [0.7, 0.85, 0.95]) expect(mean(rho, 'snake')).toBeLessThan(mean(rho, 'lines'));
    expect(mean(0.85, 'lines')).toBeGreaterThan(mean(0.85, 'snake') * 1.1);
    const a = afternoon(0.85);
    expect(meanWait(simulate(a, TILLS, 'snake'))).toBeLessThan(meanWait(simulate(a, TILLS, 'lines')));
  });

  it('makes the mean wait rise with utilisation (0.9 above 0.6)', () => {
    for (const mode of modes) {
      const low = meanWait(simulate(afternoon(0.6), TILLS, mode));
      const high = meanWait(simulate(afternoon(0.9), TILLS, mode));
      expect(high).toBeGreaterThan(low);
    }
  });

  it('counts only the customers whose service began by t', () => {
    const s = simulate(afternoon(0.85), TILLS, 'lines');
    expect(meanWait(s, 0)).toBe(0);
    expect(meanWait(s, Infinity)).toBe(meanWait(s));
  });
});

describe('waitCurve', () => {
  it('rises with busyness for both shops, steeply near full', () => {
    const rhos = [0.4, 0.6, 0.8, 0.9, 0.98];
    const c = waitCurve(TILLS, CURVE_SEEDS, HORIZON, rhos);
    for (const key of ['snake', 'lines'] as const) {
      for (let k = 1; k < c.length; k++) expect(c[k]?.[key]).toBeGreaterThanOrEqual(c[k - 1]?.[key] ?? 0);
      const near = (c[4]?.[key] ?? 0) - (c[3]?.[key] ?? 0);
      const far = (c[1]?.[key] ?? 0) - (c[0]?.[key] ?? 0);
      expect(near).toBeGreaterThan(far * 3);
    }
  });
});

describe('the expected-wait curve', () => {
  it('matches the mean of many other afternoons at 85% and 4 tills, not one lucky draw', () => {
    const point = waitCurve(TILLS, CURVE_SEEDS, HORIZON, [0.85])[0];
    const other = waitCurve(TILLS, Array.from({ length: 150 }, (_, k) => 5000 + k), HORIZON, [0.85])[0];
    for (const key of ['snake', 'lines'] as const) {
      const got = point?.[key] ?? 0;
      const want = other?.[key] ?? 1;
      expect(got).toBeGreaterThan(want * 0.75);
      expect(got).toBeLessThan(want * 1.25);
      expect(got).toBeGreaterThan(1.5);
    }
    expect(point?.lines ?? 0).toBeGreaterThan(point?.snake ?? 9);
  });
});

describe('run, floor and clock', () => {
  const run = buildRun({ tills: TILLS, rho: 0.85, seed: SEED });

  it('plays past the last customer out and sizes the pool to the peak occupancy', () => {
    for (const mode of modes) {
      const shop = run.shops[mode];
      expect(run.length).toBeGreaterThan(Math.max(...shop.served.end));
      expect(shop.occupancy).toBe(peakOccupancy(run.a, shop.served, 0.7));
      expect(shop.rolling.length).toBe(run.length + 1);
    }
  });

  it('puts everyone on the floor inside the pool, and nobody there before opening or after closing', () => {
    for (const mode of modes) {
      const shop = run.shops[mode];
      const floor = makeFloor(400, 300, mode, TILLS, shop.waiting);
      const pool = makePool(shop.occupancy, TILLS);
      const lo = { i: 0, t: 0 };
      place(floor, run.a.at, shop.served, 0, pool, lo);
      expect(pool.n).toBe(0);
      let most = 0;
      for (let t = 0; t <= run.length; t += 0.5) {
        place(floor, run.a.at, shop.served, t, pool, lo);
        most = Math.max(most, pool.n);
      }
      expect(most).toBeLessThanOrEqual(shop.occupancy);
      expect(most).toBeGreaterThan(5);
      place(floor, run.a.at, shop.served, run.length, pool, lo);
      expect(pool.n).toBe(0);
    }
  });

  it('places a customer by time alone: going back to a time gives the same place', () => {
    const shop = run.shops.snake;
    const floor = makeFloor(400, 300, 'snake', TILLS, shop.waiting);
    const pool = makePool(shop.occupancy, TILLS);
    const lo = { i: 0, t: 0 };
    place(floor, run.a.at, shop.served, 100, pool, lo);
    const first = [pool.n, ...pool.x.slice(0, pool.n), ...pool.y.slice(0, pool.n)];
    place(floor, run.a.at, shop.served, 180, pool, lo);
    place(floor, run.a.at, shop.served, 100, pool, lo);
    expect([pool.n, ...pool.x.slice(0, pool.n), ...pool.y.slice(0, pool.n)]).toEqual(first);
  });

  it('keeps dots on the floor while they queue', () => {
    for (const mode of modes) {
      const shop = run.shops[mode];
      const floor = makeFloor(360, 260, mode, TILLS, shop.waiting);
      const pool = makePool(shop.occupancy, TILLS);
      const lo = { i: 0, t: 0 };
      for (let t = 30; t < 200; t += 7) {
        place(floor, run.a.at, shop.served, t, pool, lo);
        for (let k = 0; k < pool.n; k++) {
          if (pool.kind[k] !== 0 || (pool.waited[k] ?? 0) < 0.6) continue;
          expect(pool.x[k]).toBeGreaterThanOrEqual(0);
          expect(pool.x[k]).toBeLessThanOrEqual(360);
          expect(pool.y[k]).toBeGreaterThan(0);
          expect(pool.y[k]).toBeLessThanOrEqual(262);
        }
      }
    }
  });

  it('loops: holds at the end, then restarts', () => {
    const clock = createClock(10, 5);
    let looped = false;
    for (let k = 0; k < 400 && !looped; k++) looped = clock.tick(50);
    expect(looped).toBe(true);
    expect(clock.t).toBe(0);
    expect(clock.fade).toBeLessThan(1);
  });
});

describe('frame', () => {
  const inside = (r: { x: number; y: number; w: number; h: number }, W: number, H: number) =>
    r.x >= 0 && r.y >= 0 && r.x + r.w <= W && r.y + r.h <= H && r.w > 0 && r.h > 0;

  it('keeps every part inside the box from a phone card to a wide view, floors apart', () => {
    for (const [W, H, card] of [[340, 320, true], [560, 320, true], [390, 650, false], [560, 600, false], [900, 600, false], [1200, 720, false], [1000, 330, false], [800, 300, false]] as const) {
      const f = computeFrame(W, H, card);
      for (const r of [f.floors.snake, f.floors.lines, f.heads.snake, f.heads.lines]) expect(inside(r, W, H)).toBe(true);
      const a = f.floors.snake;
      const b = f.floors.lines;
      const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
      expect(apart).toBe(true);
      expect(f.wide).toBe(card ? W >= 440 : W >= 720);
    }
  });
});
