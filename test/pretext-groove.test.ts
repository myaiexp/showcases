// Groove's pure layout: pressing text into rings, planning a side, fitting the label
import './pretext-stub.ts';
import { beforeEach, describe, expect, it } from 'vitest';
import { prepareWithSegments } from '@chenglou/pretext';
import { press, pressed } from '../packages/pretext/examples/groove/press.ts';
import { armPosition, fitSize, planSide, radiusAt, radiiFor, type Spec } from '../packages/pretext/examples/groove/deck.ts';
import { fitLabel } from '../packages/pretext/examples/groove/label.ts';
import { SIDES } from '../packages/pretext/examples/groove/data.ts';
import { resetPretext } from './pretext-stub.ts';

beforeEach(resetPretext);

const TAU = Math.PI * 2;
const font = (px: number): string => `${px}px Test`;
const words = (n: number): string => Array.from({ length: n }, (_, i) => `word${i % 13}`).join(' ');
const GAP = 0.34;

describe('press', () => {
  const radii = [120, 105, 90, 75, 60, 45, 30];

  it('holds no more text in an inner ring than in an outer one', () => {
    const p = prepareWithSegments(words(120), font(12));
    const rings = press(p, radii, GAP, 0);
    expect(rings.length).toBeGreaterThan(3);
    for (let i = 1; i < rings.length - 1; i++) {
      expect(rings[i]!.words.length).toBeLessThanOrEqual(rings[i - 1]!.words.length);
    }
    expect(rings[0]!.words.length).toBeGreaterThan(rings[rings.length - 2]!.words.length);
  });

  for (const ls of [0, 2]) {
    it(`increases word angles along a ring and ends before 2π − gap (letter spacing ${ls})`, () => {
      const p = prepareWithSegments(words(120), font(12), { letterSpacing: ls });
      for (const ring of press(p, radii, GAP, ls)) {
        let prev = -1;
        for (const w of ring.words) {
          expect(w.angle).toBeGreaterThan(prev);
          prev = w.angle + w.span;
        }
        expect(ring.end).toBeLessThanOrEqual(TAU - GAP + 1e-9);
      }
    });
  }

  it('advances by segment width plus letter spacing', () => {
    const text = 'aa bb cc';
    const pa = prepareWithSegments(text, font(10), { letterSpacing: 0 });
    const pb = prepareWithSegments(text, font(10), { letterSpacing: 2 });
    const a = press(pa, [200], GAP, 0)[0]!;
    const b = press(pb, [200], GAP, 2)[0]!;
    // words start at segments 2 and 4: the sum of each earlier advance, derived from both handles
    for (const [k, seg] of [[1, 2], [2, 4]] as const) {
      let want = 0;
      for (let i = 0; i < seg; i++) want += pb.widths[i]! + 2 - pa.widths[i]!;
      expect((b.words[k]!.angle - a.words[k]!.angle) * 200).toBeCloseTo(want, 6);
    }
  });

  it('reports whether the text found room', () => {
    const p = prepareWithSegments(words(200), font(12));
    expect(pressed(p, radii, GAP, 0).done).toBe(false);
    expect(pressed(prepareWithSegments('hi there', font(12)), radii, GAP, 0).done).toBe(true);
  });

  it('puts a word wider than the ring in as one chunk of the line width', () => {
    const p = prepareWithSegments('x'.repeat(200), font(12));
    const rings = press(p, [30, 25], GAP, 0);
    expect(rings[0]!.words).toHaveLength(1);
  });
});

describe('planSide', () => {
  const spec: Spec = { R: 150, labelR: 50, ls: 0.5, gap: GAP, font };

  it('fits every poem of both sides at the fitted size', () => {
    const size = fitSize(SIDES, spec);
    expect(size).toBeGreaterThanOrEqual(7);
    for (const side of SIDES) {
      const plan = planSide(side, size, spec);
      expect(plan.done).toBe(true);
      expect(plan.tracks.every((t) => t.rings.length > 0)).toBe(true);
    }
  });

  it('keeps tracks in separate bands, outermost first', () => {
    const plan = planSide(SIDES[0]!, 8, spec);
    const radii = radiiFor(8, spec);
    const all = plan.tracks.flatMap((t) => t.rings.map((r) => r.radius));
    expect(all).toEqual([...all].sort((x, y) => y - x));
    expect(all.length).toBeLessThan(radii.length);
    expect(new Set(all).size).toBe(all.length);
  });

  it('moves the arm monotonically between ring 0 and the last ring', () => {
    let prev = 0;
    for (let t = 0; t < 5; t += 0.05) {
      const p = armPosition(t, 5);
      expect(p).toBeGreaterThanOrEqual(prev - 1e-9);
      expect(p).toBeLessThanOrEqual(4);
      prev = p;
    }
    expect(armPosition(2.1, 5)).toBe(2);
    const rings = press(prepareWithSegments(words(60), font(12)), [100, 80, 60], GAP, 0);
    expect(radiusAt(rings, 0.5)).toBeCloseTo((rings[0]!.radius + rings[1]!.radius) / 2, 6);
  });
});

describe('fitLabel', () => {
  it('keeps every row inside its chord and the whole line in', () => {
    const fit = fitLabel('and a stranger\'s voice comes in', font, 50);
    expect(fit.fits).toBe(true);
    expect(fit.lines.join(' ').length).toBeGreaterThan(0);
    const ar = 50 * 0.74;
    for (const l of fit.lines) {
      const half = ((l.text.length * fit.size * 0.5) / 2) * 0.999;
      const y = Math.abs(l.y) + fit.lineHeight / 2;
      expect(half).toBeLessThanOrEqual(Math.sqrt(ar * ar - y * y) + 1e-6);
    }
    expect(fit.lines.map((l) => l.text).join(' ')).toBe("and a stranger's voice comes in");
  });

  it('sets a shorter line larger', () => {
    expect(fitLabel('the sea', font, 50).size).toBeGreaterThan(fitLabel('and a stranger\'s voice comes in', font, 50).size);
  });
});
