// Grain Field logic: the scan window and its mirror, spark rate, the pitch lattice, scanner motion
import { describe, expect, it } from 'vitest';
import {
  FROZEN_WINDOW,
  GRAIN_MAX,
  GRAIN_MIN,
  LATTICE,
  PITCHES,
  WINDOW,
  advance,
  aim,
  audioWindow,
  detuneFor,
  finish,
  grainAt,
  mirror,
  newScanner,
  overlapFor,
  peaks,
  snapDetune,
  sparkRate,
  windowFor,
} from '../packages/tone-js/examples/grain-field/grains.ts';
import { CARD_SECONDS, finger, modeAt } from '../packages/tone-js/examples/grain-field/script.ts';

const D = 8;

describe('grain-field window', () => {
  it('stays inside the recording at every position, frozen or not', () => {
    for (const width of [WINDOW, FROZEN_WINDOW, 20]) {
      for (let i = -2; i <= 22; i++) {
        const w = windowFor(i / 20, width, D);
        expect(w.start).toBeGreaterThanOrEqual(0);
        expect(w.end).toBeLessThanOrEqual(D + 1e-9);
        expect(w.end).toBeGreaterThan(w.start);
      }
    }
  });

  it('keeps its width and centres on the finger away from the edges', () => {
    const w = windowFor(0.5, WINDOW, D);
    expect(w.end - w.start).toBeCloseTo(WINDOW);
    expect((w.start + w.end) / 2).toBeCloseTo(4);
  });

  it('mirrors inside the buffer, keeps its width and mirrors back to itself', () => {
    for (let i = 0; i <= 20; i++) {
      const w = windowFor(i / 20, WINDOW, D);
      const m = mirror(w, D);
      expect(m.start).toBeGreaterThanOrEqual(-1e-9);
      expect(m.end).toBeLessThanOrEqual(D + 1e-9);
      expect(m.end - m.start).toBeCloseTo(w.end - w.start);
      const back = mirror(m, D);
      expect(back.start).toBeCloseTo(w.start);
      expect(back.end).toBeCloseTo(w.end);
    }
  });

  it('hands the player the mirrored window only when reversed, and the picture keeps the forward one', () => {
    const s = newScanner();
    aim(s, 0.2, 0.5, { freeze: false, rate: 1, reverse: true, duration: D });
    const forward = windowFor(0.2, WINDOW, D);
    expect(s.start).toBeCloseTo(forward.start);
    const heard = audioWindow(s, D);
    expect(heard.start).toBeCloseTo(D - forward.end);
    aim(s, 0.2, 0.5, { freeze: false, rate: 1, reverse: false, duration: D });
    expect(audioWindow(s, D).start).toBeCloseTo(forward.start);
  });
});

describe('grain-field grains', () => {
  it('maps height to grain size on a log scale, long at the top', () => {
    expect(grainAt(0)).toBeCloseTo(GRAIN_MAX);
    expect(grainAt(1)).toBeCloseTo(GRAIN_MIN);
    expect(grainAt(0.5)).toBeCloseTo(Math.sqrt(GRAIN_MIN * GRAIN_MAX));
    expect(grainAt(-3)).toBeCloseTo(GRAIN_MAX);
  });

  it('crossfades by less than half a grain, so grains always tile', () => {
    for (const g of [GRAIN_MIN, 0.1, GRAIN_MAX]) expect(overlapFor(g)).toBeLessThan(g / 2);
  });

  it('starts rate / grainSize grains per second', () => {
    expect(sparkRate(0.2, 1)).toBeCloseTo(5);
    expect(sparkRate(0.05, 2)).toBeCloseTo(40);
    expect(sparkRate(0.5, 0.35)).toBeCloseTo(0.7);
  });

  it('owes sparks at that rate as the scanner advances, and walks the window', () => {
    const s = newScanner();
    aim(s, 0.5, 0.5, { freeze: false, rate: 1, reverse: false, duration: D });
    let sparks = 0;
    for (let i = 0; i < 60; i++) {
      advance(s, 1 / 60);
      sparks += s.burst;
      s.burst = 0;
    }
    expect(sparks).toBeGreaterThanOrEqual(Math.floor(sparkRate(s.grain, 1)) - 1);
    expect(sparks).toBeLessThanOrEqual(Math.ceil(sparkRate(s.grain, 1)) + 1);
    expect(s.pos).toBeGreaterThanOrEqual(s.start);
    expect(s.pos).toBeLessThanOrEqual(s.start + s.width);
  });

  it('walks a reversed window from its right edge to its left', () => {
    const s = newScanner();
    aim(s, 0.5, 0.5, { freeze: false, rate: 1, reverse: true, duration: D });
    const first = s.pos;
    advance(s, 0.3);
    expect(first).toBeCloseTo(s.start + s.width);
    expect(s.pos).toBeLessThan(first);
  });
});

describe('grain-field pitch', () => {
  const stacks = new Set<number>();
  for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) stacks.add(700 * a + 1200 * b);

  it('only offers fifths and octaves', () => {
    for (const c of [...PITCHES, ...LATTICE]) expect(stacks.has(c)).toBe(true);
  });

  it('puts both fingers on the lattice for every pitch', () => {
    for (const p of PITCHES) for (const f of [0, 1]) expect(stacks.has(detuneFor(f, p))).toBe(true);
  });

  it('puts the second finger a fifth or an octave above the first', () => {
    for (const p of PITCHES) expect([700, 1200]).toContain(detuneFor(1, p) - detuneFor(0, p));
  });

  it('snaps free cents to the nearest lattice step', () => {
    expect(snapDetune(0)).toBe(0);
    expect(snapDetune(400)).toBe(700);
    expect(snapDetune(-1000)).toBe(-1200);
    expect(snapDetune(5000)).toBe(1900);
  });
});

describe('grain-field recording and card script', () => {
  it('normalises, fades both ends and keeps the peak under 1', () => {
    const rate = 1000;
    const ch = new Float32Array(8 * rate).fill(0.2);
    const [out] = finish([ch], rate);
    expect(out![0]).toBeCloseTo(0);
    expect(out![out!.length - 1]).toBeCloseTo(0, 2);
    expect(Math.max(...out!)).toBeCloseTo(0.85);
  });

  it('measures slice peaks as 0..1', () => {
    const ch = new Float32Array(1000);
    ch[600] = -0.5;
    const p = peaks([ch], 10);
    expect(p[6]).toBe(1);
    expect(p[0]).toBe(0);
  });

  it('keeps scripted fingers on the field and the modes in range', () => {
    for (let t = 0; t < CARD_SECONDS; t += 0.05) {
      for (const i of [0, 1]) {
        const f = finger(i, t);
        expect(f.x).toBeGreaterThanOrEqual(0);
        expect(f.x).toBeLessThanOrEqual(1);
        expect(f.y).toBeGreaterThanOrEqual(0);
        expect(f.y).toBeLessThanOrEqual(1);
      }
      expect(PITCHES[modeAt(t).pitch]).toBeDefined();
    }
  });
});
