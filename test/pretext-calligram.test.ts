// Calligram's pure layout: row spans, pouring text into a polygon, fitting the size
import './pretext-stub.ts';
import { beforeEach, describe, expect, it } from 'vitest';
import { prepareWithSegments } from '@chenglou/pretext';
import { fitSize, pour, rowSpans, tiers, type Pt, type Tier } from '../packages/pretext/examples/calligram/pour.ts';
import { deform, dragHandle, handleAt, HANDLES, N, noOffsets, ORDER, SHAPES } from '../packages/pretext/examples/calligram/shapes.ts';
import { resetPretext } from './pretext-stub.ts';

beforeEach(resetPretext);

const square: Pt[] = [[0, 0], [300, 0], [300, 300], [0, 300]];
const font = (px: number): string => `${px}px Test`;
/** A single-size pour, as before graded type. */
const one = (p: Tier['p'], lh: number, minW: number): Tier[] => [{ p, px: 14, lh, minW }];
const words = (n: number): string => Array.from({ length: n }, (_, i) => `word${i % 17}`).join(' ');

describe('rowSpans', () => {
  it('gives a square one span per row equal to its width', () => {
    for (const top of [0, 40, 280]) expect(rowSpans(square, top, top + 20, 10)).toEqual([[0, 300]]);
  });

  it('gives the crescent two spans in some rows', () => {
    const poly = SHAPES.crescent.map(([x, y]): Pt => [x * 400, y * 400]);
    const counts: number[] = [];
    for (let y = 0; y < 400; y += 10) counts.push(rowSpans(poly, y, y + 10, 4).length);
    expect(counts).toContain(2);
  });

  it('keeps sep between spans either side of a narrow notch', () => {
    const notch: Pt[] = [[0, 0], [98, 0], [100, 100], [102, 0], [200, 0], [200, 100], [0, 100]];
    const [l, r] = rowSpans(notch, 10, 20, 10, 12);
    expect(r![0] - l![1]).toBeGreaterThanOrEqual(12 - 1e-9);
  });

  it('drops spans narrower than minW', () => {
    expect(rowSpans(square, 0, 20, 400)).toEqual([]);
  });
});

describe('pour', () => {
  const p = prepareWithSegments(words(60), font(14));

  it('keeps every word of every line inside its slot', () => {
    const heart = SHAPES.heart.map(([x, y]): Pt => [x * 300, y * 300]);
    const { lines } = pour(one(p, 20, 28), heart);
    expect(lines.length).toBeGreaterThan(3);
    for (const l of lines) {
      for (const w of l.words) expect(w.x).toBeGreaterThanOrEqual(l.x - 1e-6);
      const lastW = l.words[l.words.length - 1]!;
      expect(lastW.x + 14 * 0.5 * lastW.text.length).toBeLessThanOrEqual(l.x + l.slot + 1e-6);
    }
  });

  it('justifies lines to the slot edge except the last', () => {
    const { lines, done } = pour(one(prepareWithSegments(words(40), font(14)), 20, 28), square);
    expect(done).toBe(true);
    for (const l of lines.slice(0, -1)) {
      const w = l.words[l.words.length - 1]!;
      expect(w.x + 14 * 0.5 * w.text.length).toBeCloseTo(l.x + l.slot, 4);
    }
    expect(lines[lines.length - 1]!.last).toBe(true);
  });

  it('reports not done when the rows run out', () => {
    expect(pour(one(prepareWithSegments(words(400), font(14)), 20, 28), square).done).toBe(false);
  });
});

describe('fitSize', () => {
  it('returns the largest size at which 400 words fill a 300 x 300 square', () => {
    const text = words(400);
    const s = fitSize(text, font, square, 1.4);
    const fits = (n: number): boolean => pour(tiers(text, font, n, 1.4), square).done;
    expect(s).toBeGreaterThanOrEqual(9);
    if (s > 9 || fits(9)) expect(fits(s)).toBe(true);
    if (s < 40) expect(fits(s + 1)).toBe(false);
  });
});

describe('shapes', () => {
  it('resamples every shape to 96 points inside the unit box', () => {
    for (const k of ORDER) {
      expect(SHAPES[k]).toHaveLength(N);
      for (const [x, y] of SHAPES[k]) {
        expect(x).toBeGreaterThanOrEqual(-1e-6);
        expect(x).toBeLessThanOrEqual(1 + 1e-6);
        expect(y).toBeGreaterThanOrEqual(-1e-6);
        expect(y).toBeLessThanOrEqual(1 + 1e-6);
      }
    }
  });

  it('drags a handle to the target and leaves the unmoved shape alone', () => {
    const base = SHAPES.heart;
    expect(deform(base, noOffsets())).toEqual(base);
    const target: Pt = [handleAt(base, 2)[0] + 0.12, handleAt(base, 2)[1] - 0.05];
    const moved = dragHandle(base, noOffsets(), 2, target);
    const at = handleAt(deform(base, moved), 2);
    expect(at[0]).toBeCloseTo(target[0], 2);
    expect(at[1]).toBeCloseTo(target[1], 2);
    expect(moved).toHaveLength(HANDLES);
  });
});

describe('graded type', () => {
  it('fills the heart narrow ends with smaller sizes than the main one', () => {
    const heart = SHAPES.heart.map(([x, y]): Pt => [x * 400, y * 400]);
    const grades = tiers(words(120), font, 16, 1.4);
    expect(grades.map((g) => g.px)).toEqual([16, 13, 10, 8]);
    const { lines } = pour(grades, heart);
    const sizes = new Set(lines.map((l) => l.px));
    expect(sizes.has(16)).toBe(true);
    expect([...sizes].some((px) => px < 16)).toBe(true);
  });
});
