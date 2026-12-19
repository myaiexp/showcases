// Euclid Orbits logic: the Euclidean generator, rotation, ring edits and coincidences
import { describe, expect, it } from 'vitest';
import { BARS, CHORDS, PRESET, bassNote, bellNote } from '../packages/tone-js/examples/euclid-orbits/data.ts';
import {
  GRID,
  clampSpec,
  coincidences,
  euclid,
  hitSteps,
  nudge,
  ordinals,
  patternText,
  ringPattern,
  rotate,
} from '../packages/tone-js/examples/euclid-orbits/euclid.ts';

const text = (k: number, n: number) => patternText(euclid(k, n));

describe('euclid', () => {
  it('E(3,8) is x..x..x.', () => expect(text(3, 8)).toBe('x..x..x.'));
  it('E(5,8) is x.xx.xx.', () => expect(text(5, 8)).toBe('x.xx.xx.'));
  it('spreads k pulses evenly: gaps differ by at most one', () => {
    for (let n = 2; n <= 16; n++) {
      for (let k = 1; k <= n; k++) {
        const pat = euclid(k, n);
        expect(pat.filter(Boolean)).toHaveLength(k);
        const hits = hitSteps(pat);
        const gaps = hits.map((h, i) => (hits[(i + 1) % k]! - h + n) % n || n);
        expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThanOrEqual(1);
      }
    }
  });
  it('handles k = 0 and k = n', () => {
    expect(text(0, 5)).toBe('.....');
    expect(text(5, 5)).toBe('xxxxx');
    expect(text(9, 5)).toBe('xxxxx');
    expect(euclid(3, 0)).toEqual([]);
  });
});

describe('rotation', () => {
  it('shifts the pattern later and wraps', () => {
    expect(patternText(rotate(euclid(3, 8), 1))).toBe('.x..x..x');
    expect(patternText(rotate(euclid(3, 8), 3))).toBe('.x.x..x.');
    expect(rotate(euclid(3, 8), 8)).toEqual(euclid(3, 8));
    expect(rotate(euclid(3, 8), -1)).toEqual(rotate(euclid(3, 8), 7));
  });
  it('ringPattern applies the spec rotation', () => {
    expect(hitSteps(ringPattern({ n: 8, k: 3, rot: 2 }))).toEqual([0, 2, 5]);
  });
  it('numbers each pulse by how many came before it', () => {
    expect(ordinals([true, false, true, true])).toEqual([0, 1, 1, 2]);
  });
});

describe('ring edits', () => {
  it('keeps specs legal', () => {
    expect(clampSpec({ n: 40, k: 99, rot: -1 })).toEqual({ n: 16, k: 16, rot: 15 });
    expect(clampSpec({ n: 1, k: -2, rot: 9 })).toEqual({ n: 2, k: 0, rot: 1 });
  });
  it('pulls k back when n shrinks and wraps rotation', () => {
    expect(nudge({ n: 5, k: 5, rot: 4 }, 'n', -1)).toEqual({ n: 4, k: 4, rot: 0 });
    expect(nudge({ n: 8, k: 3, rot: 7 }, 'rot', 1)).toEqual({ n: 8, k: 3, rot: 0 });
    expect(nudge({ n: 8, k: 8, rot: 0 }, 'k', 1).k).toBe(8);
  });
});

describe('coincidences', () => {
  it('finds where rings strike together in the bar', () => {
    const c = coincidences([
      { n: 4, k: 4, rot: 0 },
      { n: 3, k: 3, rot: 0 },
    ]);
    expect(c).toEqual([{ at: 0, rings: [0, 1] }]);
  });
  it('3 against 6 meet on every pulse of the 3', () => {
    const c = coincidences([
      { n: 3, k: 3, rot: 0 },
      { n: 6, k: 6, rot: 0 },
    ]);
    expect(c.map((x) => x.at)).toEqual([0, 1 / 3, 2 / 3]);
  });
  it('ignores muted rings', () => {
    const specs = [PRESET[0]!, PRESET[1]!];
    expect(coincidences(specs, [false, true])).toEqual([]);
  });
  it('GRID divides by every step count', () => {
    for (let n = 2; n <= 16; n++) expect(GRID % n).toBe(0);
  });
  it('the preset strikes together at the bar line', () => {
    expect(coincidences(PRESET)[0]!.at).toBe(0);
  });
});

describe('chord walk', () => {
  it('stays inside the chord and loops the progression', () => {
    for (let bar = 0; bar < BARS * 2; bar++) {
      const chord = CHORDS[bar % BARS]!;
      for (let ord = 0; ord < 10; ord++) expect(chord).toContain(bassNote(bar, ord));
    }
    expect(bassNote(0, 3)).toBe(bassNote(BARS, 3));
  });
  it('rings the bell in a bright register', () => {
    for (let ord = 0; ord < 12; ord++) expect(bellNote(1, ord)).toBeGreaterThanOrEqual(70);
  });
});
