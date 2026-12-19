// Gravel Rally models: stage generator, car, lap gates, ghost and autopilot
import { describe, expect, it } from 'vitest';
import { newPilot, think } from '../packages/phaser/examples/gravel-rally/autopilot.ts';
import { newCar, speedOf, step, type Controls } from '../packages/phaser/examples/gravel-rally/car.ts';
import { createRecorder, GHOST_CAP, GHOST_HZ, sample, type Pose } from '../packages/phaser/examples/gravel-rally/ghost.ts';
import { clock, LAPS, newRace, scoreOf, timeOf, update, type RaceEvent } from '../packages/phaser/examples/gravel-rally/laps.ts';
import {
  blank, confine, GATES, HALF, isTarmac, LIMIT, makeTrack, MIN_RADIUS, nearest, pointAt, problemWith, progressAt,
  surfaceOf, type Track,
} from '../packages/phaser/examples/gravel-rally/track.ts';
import { treeSpots } from '../packages/phaser/examples/gravel-rally/trees.ts';

const DT = 1 / 60;
const GO: Controls = { throttle: 1, steer: 0, hand: false };

/** True when segments p1-p2 and p3-p4 cross. */
function cross(t: Track, a: number, b: number, c: number, d: number): boolean {
  const o = (i: number, j: number, k: number): number =>
    (t.x[j]! - t.x[i]!) * (t.y[k]! - t.y[i]!) - (t.y[j]! - t.y[i]!) * (t.x[k]! - t.x[i]!);
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
}

describe('track', () => {
  it('is the same stage for the same seed, a different one for another', () => {
    expect(makeTrack(5).x).toEqual(makeTrack(5).x);
    expect(makeTrack(5).x).not.toEqual(makeTrack(6).x);
  });

  it('is closed, evenly sampled, gentle in the corners and never crosses itself', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const t = makeTrack(seed);
      expect(problemWith(t), `seed ${seed}`).toBeNull();
      // Closed: the last sample sits one step from the first.
      expect(Math.hypot(t.x[0]! - t.x[t.n - 1]!, t.y[0]! - t.y[t.n - 1]!)).toBeLessThan(t.step * 1.2);
      // Failures are collected and asserted once per seed: an expect() per sample pair made this
      // test take seconds.
      const uneven: number[] = [];
      for (let i = 0; i < t.n; i++) {
        const d = Math.hypot(t.x[(i + 1) % t.n]! - t.x[i]!, t.y[(i + 1) % t.n]! - t.y[i]!);
        const sharp = Math.abs(t.k[i]!) > 1 / MIN_RADIUS;
        if (d <= t.step * 0.6 || d >= t.step * 1.4 || sharp) uneven.push(i);
      }
      expect(uneven, `seed ${seed}: uneven or sharp samples`).toEqual([]);
      // Crossing test on a thinned loop (every 4th sample), skipping neighbours.
      const idx = Array.from({ length: Math.floor(t.n / 4) }, (_, i) => i * 4);
      const crossings: [number, number][] = [];
      for (let i = 0; i < idx.length; i++) {
        for (let j = i + 2; j < idx.length; j++) {
          if (i === 0 && j === idx.length - 1) continue;
          if (cross(t, idx[i]!, idx[(i + 1) % idx.length]!, idx[j]!, idx[(j + 1) % idx.length]!)) crossings.push([i, j]);
        }
      }
      expect(crossings, `seed ${seed}: the loop crosses itself`).toEqual([]);
      expect(t.bounds.maxX - t.bounds.minX).toBeLessThan(3500);
      expect(t.bounds.maxY - t.bounds.minY).toBeLessThan(2600);
    }
  });

  it('has tarmac and gravel, the line on tarmac, and gates in driving order', () => {
    const t = makeTrack(9);
    expect(isTarmac(t, 0)).toBe(true);
    const share = Array.from({ length: 200 }, (_, i) => isTarmac(t, (i / 200) * t.length)).filter(Boolean).length / 200;
    expect(share).toBeGreaterThan(0.2);
    expect(share).toBeLessThan(0.7);
    expect(t.gates).toHaveLength(GATES);
    expect(t.gates[0]!.s).toBe(0);
    for (let i = 1; i < GATES; i++) expect(t.gates[i]!.s).toBeGreaterThan(t.gates[i - 1]!.s);
  });

  it('knows how far along a point is, which side and which surface', () => {
    const t = makeTrack(3);
    for (const f of [0.05, 0.3, 0.55, 0.9]) {
      const s = f * t.length;
      const p = pointAt(t, s);
      expect(Math.abs(progressAt(t, p.x, p.y) - s)).toBeLessThan(2);
      const right = nearest(t, p.x - Math.sin(p.a) * 30, p.y + Math.cos(p.a) * 30);
      expect(right.off).toBeCloseTo(30, 0);
      const left = nearest(t, p.x + Math.sin(p.a) * 30, p.y - Math.cos(p.a) * 30);
      expect(left.off).toBeCloseTo(-30, 0);
      const away = nearest(t, p.x - Math.sin(p.a) * (HALF + 20), p.y + Math.cos(p.a) * (HALF + 20));
      expect(surfaceOf(t, away)).toBe('grass');
      expect(surfaceOf(t, nearest(t, p.x, p.y))).toBe(isTarmac(t, s) ? 'tarmac' : 'gravel');
    }
  });

  it('keeps a body inside the forest wall and leaves one inside alone', () => {
    const t = makeTrack(4);
    const p = pointAt(t, 800);
    const body = { x: p.x - Math.sin(p.a) * (LIMIT + 40), y: p.y + Math.cos(p.a) * (LIMIT + 40) };
    const near = nearest(t, body.x, body.y);
    const n = confine(near, body);
    expect(n).not.toBeNull();
    expect(Math.abs(nearest(t, body.x, body.y).off)).toBeCloseTo(LIMIT, 0);
    expect(confine(nearest(t, p.x, p.y), { x: p.x, y: p.y })).toBeNull();
  });

  it('plants trees only beyond the wall', () => {
    const t = makeTrack(2);
    const trees = treeSpots(t, 2, 6);
    expect(trees.length).toBeGreaterThan(500);
    for (const tree of trees.filter((_, i) => i % 7 === 0)) {
      expect(Math.abs(nearest(t, tree.x, tree.y).off)).toBeGreaterThan(LIMIT + 20);
    }
    expect(treeSpots(t, 2, 6)).toEqual(trees);
  });
});

describe('car', () => {
  const run = (surface: 'tarmac' | 'gravel' | 'grass', seconds: number, input: Controls = GO): ReturnType<typeof newCar> => {
    const c = newCar(0, 0, 0);
    for (let i = 0; i < seconds / DT; i++) step(c, input, surface, DT);
    return c;
  };

  it('accelerates in a straight line and tops out', () => {
    const early = run('tarmac', 3);
    const a = run('tarmac', 15);
    const b = run('tarmac', 20);
    expect(a.u).toBeGreaterThan(early.u);
    expect(b.u - a.u).toBeLessThan(2);
    expect(a.u).toBeGreaterThan(350);
    expect(Math.abs(a.v)).toBeLessThan(0.01);
    expect(Math.abs(a.y)).toBeLessThan(0.01);
  });

  it('is quickest on tarmac, slower on gravel and crawls on grass', () => {
    const tarmac = run('tarmac', 12).u;
    const gravel = run('gravel', 12).u;
    const grass = run('grass', 12).u;
    expect(tarmac).toBeGreaterThan(gravel);
    expect(gravel).toBeGreaterThan(grass * 1.5);
  });

  it('is deterministic', () => {
    const plan = (i: number): Controls => ({ throttle: i % 90 < 60 ? 1 : -0.5, steer: Math.sin(i / 25), hand: i % 200 > 180 });
    const go = (): ReturnType<typeof newCar> => {
      const c = newCar(10, 20, 0.3);
      for (let i = 0; i < 1500; i++) step(c, plan(i), 'gravel', DT);
      return c;
    };
    expect(go()).toEqual(go());
  });

  it('brakes to a stop, quicker on tarmac than gravel, and reverses when held', () => {
    const stop = (surface: 'tarmac' | 'gravel'): number => {
      const c = newCar(0, 0, 0);
      c.u = 380;
      for (let i = 0; i < 600 && c.u > 1; i++) step(c, { throttle: -1, steer: 0, hand: false }, surface, DT);
      return c.x;
    };
    expect(stop('tarmac')).toBeLessThan(stop('gravel'));
    const back = run('gravel', 3, { throttle: -1, steer: 0, hand: false });
    expect(back.u).toBeLessThan(-50);
  });

  it('slides more on gravel than on tarmac in the same corner, and recovers', () => {
    const corner = (surface: 'tarmac' | 'gravel'): number => {
      const c = newCar(0, 0, 0);
      c.u = 280;
      let worst = 0;
      for (let i = 0; i < 180; i++) {
        step(c, { throttle: 1, steer: 0.7, hand: false }, surface, DT);
        worst = Math.max(worst, Math.abs(c.slip));
      }
      return worst;
    };
    expect(corner('gravel')).toBeGreaterThan(corner('tarmac'));
    // Let go and steer straight: the slide dies out instead of spinning.
    const c = newCar(0, 0, 0);
    c.u = 300;
    for (let i = 0; i < 90; i++) step(c, { throttle: 1, steer: 1, hand: false }, 'gravel', DT);
    for (let i = 0; i < 240; i++) step(c, { throttle: 0.3, steer: 0, hand: false }, 'gravel', DT);
    expect(Math.abs(c.v)).toBeLessThan(5);
    expect(Math.abs(c.r)).toBeLessThan(0.1);
  });

  it('does not spin on the spot when stopped with the wheel hard over', () => {
    const c = run('gravel', 2, { throttle: 0, steer: 1, hand: false });
    expect(Math.abs(c.a)).toBeLessThan(0.01);
    expect(speedOf(c)).toBeLessThan(0.01);
  });
});

describe('laps', () => {
  /** Drives the race along the centre line from s0 for `distance`, returning every event. */
  function drive(t: Track, race: ReturnType<typeof newRace>, s0: number, distance: number, v = 6): RaceEvent[] {
    const out: RaceEvent[] = [];
    for (let d = 0; d <= distance; d += v) {
      const p = pointAt(t, s0 + d);
      out.push(...update(race, DT, (((s0 + d) % t.length) + t.length) % t.length, p.x, p.y, p.a).map((e) => ({ ...e })));
    }
    return out;
  }

  it('starts on the line, counts gates in order and finishes after three laps', () => {
    const t = makeTrack(1);
    const race = newRace(t, t.length - 40, null);
    const events = drive(t, race, t.length - 40, t.length * LAPS + 120);
    const kinds = events.map((e) => (e.kind === 'gate' ? `g${e.gate}` : e.kind));
    const lap = ['g1', 'g2', 'g3', 'g4', 'lap'];
    expect(kinds).toEqual(['start', ...lap, ...lap, ...lap, 'finish']);
    expect(race.finished).toBe(true);
    expect(race.times).toHaveLength(LAPS);
    for (const time of race.times) expect(time).toBeCloseTo(t.length / (6 / DT), 0);
  });

  it('does not count a lap until every gate was crossed, in order', () => {
    const t = makeTrack(1);
    const race = newRace(t, t.length - 40, null);
    drive(t, race, t.length - 40, 100);
    expect(race.started).toBe(true);
    // Jump to the third gate: crossing it out of order scores nothing, and the next gate stays gate 1.
    const g3 = t.gates[3]!;
    let events = update(race, DT, g3.s - 10, g3.x, g3.y, g3.a);
    events = [...events, ...update(race, DT, g3.s + 10, g3.x, g3.y, g3.a)];
    expect(events).toHaveLength(0);
    expect(race.next).toBe(1);
    // Cutting back across the line without the gates is not a lap either.
    update(race, DT, t.length - 10, 0, 0, 0);
    expect(update(race, DT, 12, 0, 0, 0).filter((e) => e.kind === 'lap')).toHaveLength(0);
    expect(race.times).toHaveLength(0);
  });

  it('ignores gates crossed backwards and a jump across the stage', () => {
    const t = makeTrack(1);
    const race = newRace(t, 30, null);
    // Driving backwards over the line starts nothing.
    const back = [...update(race, DT, 20, 0, 0, 0), ...update(race, DT, 5, 0, 0, 0), ...update(race, DT, t.length - 5, 0, 0, 0)];
    expect(back).toHaveLength(0);
    expect(race.started).toBe(false);
    // A teleport half way round is not a crossing.
    expect(update(race, DT, t.length / 2, 0, 0, 0)).toHaveLength(0);
  });

  it('keeps the faster lap as the ghost and reports splits against it', () => {
    const t = makeTrack(1);
    const race = newRace(t, t.length - 40, null);
    const first = drive(t, race, t.length - 40, t.length + 100, 6);
    expect(first.filter((e) => e.kind === 'gate' && e.delta === null)).toHaveLength(4);
    expect(race.ghost).not.toBeNull();
    const slow = race.ghost!.time;
    const second = drive(t, race, 100 - 100 + (race.lastS % t.length), t.length, 7);
    const lap = second.find((e) => e.kind === 'lap');
    expect(lap && lap.kind === 'lap' && lap.best).toBe(true);
    expect(race.ghost!.time).toBeLessThan(slow);
    expect(second.some((e) => e.kind === 'gate' && e.delta !== null && e.delta < 0)).toBe(true);
  });

  it('turns a race time into a higher-is-better score and back', () => {
    expect(scoreOf(72_340)).toBeGreaterThan(scoreOf(75_000));
    expect(timeOf(scoreOf(72_340))).toBe(72_340);
    expect(clock(83.456)).toBe('1:23.46');
    expect(clock(5.2)).toBe('0:05.20');
  });
});

describe('ghost', () => {
  it('records at 20 Hz and stops at its cap', () => {
    const rec = createRecorder(100);
    for (let i = 0; i < 6000; i++) rec.push(i / 60, i, 0, 0);
    expect(rec.count).toBe(100);
    const short = createRecorder();
    for (let i = 0; i < 600; i++) short.push(i / 60, i, 0, 0);
    expect(short.count).toBe(10 * GHOST_HZ);
    expect(GHOST_CAP).toBe(GHOST_HZ * 180);
    // Frozen laps are copies: the buffer can start the next lap.
    const lap = short.freeze(10, [3, 6]);
    short.reset();
    short.push(0, 99, 99, 0);
    expect(lap.frames[0]).toBe(0);
    expect(lap.count).toBe(200);
  });

  it('replays between frames, turns the short way and ends', () => {
    const rec = createRecorder();
    rec.push(0, 0, 0, Math.PI - 0.1);
    rec.push(0.05, 10, 20, -Math.PI + 0.1);
    const lap = rec.freeze(0.05, []);
    const out: Pose = { x: 0, y: 0, a: 0 };
    expect(sample(lap, 0.025, out)).toBe(true);
    expect(out.x).toBeCloseTo(5);
    expect(out.y).toBeCloseTo(10);
    expect(Math.abs(Math.cos(out.a) + 1)).toBeLessThan(0.01);
    expect(sample(lap, 3, out)).toBe(false);
  });
});

describe('autopilot', () => {
  it('drives three laps of a stage, staying on the road', () => {
    for (const seed of [2, 7]) {
      const t = makeTrack(seed);
      const p0 = pointAt(t, t.length - 60);
      const car = newCar(p0.x, p0.y, p0.a);
      const pilot = newPilot(seed);
      const race = newRace(t, t.length - 60, null);
      const near = blank();
      let worst = 0;
      for (let i = 0; i < 60 * 150 && !race.finished; i++) {
        const surface = surfaceOf(t, near);
        step(car, think({ track: t, car, near }, pilot, DT), surface, DT);
        nearest(t, car.x, car.y, near);
        confine(near, car);
        worst = Math.max(worst, Math.abs(near.off));
        update(race, DT, near.s, car.x, car.y, car.a);
      }
      expect(race.finished, `seed ${seed}`).toBe(true);
      expect(worst).toBeLessThan(HALF + 40);
      expect(race.times.every((x) => x > 15 && x < 40)).toBe(true);
    }
  });

  it('wanders: two drivers do not drive the same line', () => {
    const t = makeTrack(2);
    const lines = [1, 2].map((seed) => {
      const p0 = pointAt(t, t.length - 60);
      const car = newCar(p0.x, p0.y, p0.a);
      const pilot = newPilot(seed);
      const near = blank();
      for (let i = 0; i < 60 * 10; i++) {
        step(car, think({ track: t, car, near }, pilot, DT), surfaceOf(t, near), DT);
        nearest(t, car.x, car.y, near);
      }
      return [car.x, car.y];
    });
    expect(Math.hypot(lines[0]![0]! - lines[1]![0]!, lines[0]![1]! - lines[1]![1]!)).toBeGreaterThan(1);
  });
});
