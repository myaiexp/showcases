import { describe, expect, it } from 'vitest';
import { Drift, LIMIT } from '../packages/tone-js/examples/tide-pool/creatures.ts';
import { BAR, CHORDS, CREATURES, PEBBLE_HI, PEBBLE_LO } from '../packages/tone-js/examples/tide-pool/data.ts';
import { chordIndexAt, chordTones, padMoves, pebbleTone, pickTone } from '../packages/tone-js/examples/tide-pool/harmony.ts';

const inChord = (c: (typeof CHORDS)[number], m: number): boolean => c.pcs.includes(((m % 12) + 12) % 12);

describe('tide pool harmony', () => {
  it('returns only chord tones, ascending, inside the register', () => {
    for (const c of CHORDS) {
      for (const s of CREATURES) {
        const tones = chordTones(c, s.lo, s.hi);
        expect(tones.length).toBeGreaterThan(2);
        expect(tones.every((m) => inChord(c, m) && m >= s.lo && m <= s.hi)).toBe(true);
        expect([...tones].sort((a, b) => a - b)).toEqual(tones);
      }
    }
  });

  it('keeps the pad voicing inside each chord and moving by small steps', () => {
    CHORDS.forEach((c, i) => {
      expect(c.pad.every((m) => inChord(c, m))).toBe(true);
      const next = CHORDS[(i + 1) % CHORDS.length]!;
      const moved = padMoves(c.pad, next.pad);
      expect(moved.attack.length).toBe(moved.release.length);
      expect(moved.attack.length).toBeLessThanOrEqual(3);
    });
  });

  it('maps pebble radius to tone monotonically, always a chord tone', () => {
    for (const c of CHORDS) {
      let last = -Infinity;
      for (let r = 0; r <= 1.0001; r += 0.01) {
        const m = pebbleTone(c, r, PEBBLE_LO, PEBBLE_HI);
        expect(inChord(c, m)).toBe(true);
        expect(m).toBeGreaterThanOrEqual(last);
        last = m;
      }
      expect(pebbleTone(c, 0, PEBBLE_LO, PEBBLE_HI)).toBeLessThan(pebbleTone(c, 1, PEBBLE_LO, PEBBLE_HI));
      expect(pebbleTone(c, -3, PEBBLE_LO, PEBBLE_HI)).toBe(pebbleTone(c, 0, PEBBLE_LO, PEBBLE_HI));
      expect(pebbleTone(c, 9, PEBBLE_LO, PEBBLE_HI)).toBe(pebbleTone(c, 1, PEBBLE_LO, PEBBLE_HI));
    }
  });

  it('walks creature lines by near tones and never repeats a note', () => {
    const tones = chordTones(CHORDS[0]!, 62, 76);
    let last: number | null = null;
    let seed = 3;
    const rand = (): number => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 200; i++) {
      const m = pickTone(tones, last, rand);
      expect(tones).toContain(m);
      if (last !== null) {
        expect(m).not.toBe(last);
        expect(Math.abs(m - last)).toBeLessThanOrEqual(12);
      }
      last = m;
    }
  });

  it('turns the chord every two bars and wraps the progression', () => {
    const ppq = 192;
    expect(chordIndexAt(0, ppq)).toBe(0);
    expect(chordIndexAt(ppq * 8 - 1, ppq)).toBe(0);
    expect(chordIndexAt(ppq * 8, ppq)).toBe(1);
    expect(chordIndexAt(ppq * 8 * CHORDS.length, ppq)).toBe(0);
    expect(BAR).toBeCloseTo(3);
  });
});

describe('tide pool drift', () => {
  it('keeps every creature inside the pool and moving slowly', () => {
    const d = new Drift();
    for (let i = 0; i < CREATURES.length; i++) {
      let prev = d.at(i, 0);
      for (let t = 0.1; t < 120; t += 0.1) {
        const p = d.at(i, t);
        expect(Math.abs(p.u)).toBeLessThanOrEqual(LIMIT);
        expect(Math.abs(p.v)).toBeLessThanOrEqual(LIMIT);
        expect(Math.hypot(p.u - prev.u, p.v - prev.v)).toBeLessThan(0.05);
        prev = p;
      }
    }
  });

  it('places a dragged creature where it was dropped, then drifts on from there', () => {
    const d = new Drift();
    d.place(1, 10, 0.2, -0.3);
    expect(d.at(1, 10).u).toBeCloseTo(0.2);
    expect(d.at(1, 10).v).toBeCloseTo(-0.3);
    expect(Math.hypot(d.at(1, 14).u - 0.2, d.at(1, 14).v + 0.3)).toBeLessThan(0.5);
  });
});
