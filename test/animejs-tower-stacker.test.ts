// Tower Stacker: a landed block is cut exactly where it overhangs, on the side it overhangs
import { describe, expect, it } from 'vitest';
import { judge, type Axis, type Slab } from '../packages/animejs/examples/tower-stacker/stack.ts';

const TOLERANCE = 0.055;
const AXES: Axis[] = ['x', 'z'];
const SIZE = { x: 'w', z: 'd' } as const;
const top: Slab = { x: 0.7, z: -1.3, w: 3, d: 2.2 };

/** A slab's extent along one axis. */
const span = (s: Slab, axis: Axis): [number, number] => [s[axis] - s[SIZE[axis]] / 2, s[axis] + s[SIZE[axis]] / 2];

function cutOf(slab: Slab, axis: Axis, off: number) {
  const v = judge(slab, axis, off, TOLERANCE);
  if (v.kind !== 'cut') throw new Error(`expected a cut at ${axis} ${off}, got ${v.kind}`);
  return v;
}

describe.each(AXES)('a drop along %s', (axis) => {
  const other: Axis = axis === 'x' ? 'z' : 'x';
  const size = top[SIZE[axis]];
  const offsets = [0.06, 0.3, 1, size - 0.05].flatMap((o) => [o, -o]);

  it('is perfect up to and at the tolerance, and a cut just past it', () => {
    for (const off of [0, 0.02, -0.02, TOLERANCE, -TOLERANCE]) expect(judge(top, axis, off, TOLERANCE).kind).toBe('perfect');
    for (const off of [TOLERANCE + 1e-6, -TOLERANCE - 1e-6]) expect(judge(top, axis, off, TOLERANCE).kind).toBe('cut');
  });

  it('is a miss when the overlap is a 0.04 sliver, less, or nothing', () => {
    const narrow: Slab = { ...top, [SIZE[axis]]: 0.08 };
    // 0.08 - 0.04 is exactly 0.04 in doubles, so this is the boundary itself
    expect(judge(narrow, axis, 0.04, 0.01).kind).toBe('miss');
    expect(judge(narrow, axis, 0.039, 0.01).kind).toBe('cut');
    for (const off of [size - 0.03, size, size + 2]) {
      expect(judge(top, axis, off, TOLERANCE).kind).toBe('miss');
      expect(judge(top, axis, -off, TOLERANCE).kind).toBe('miss');
    }
  });

  it('keeps what rests on the top block and cuts what overhangs it', () => {
    const [topLo, topHi] = span(top, axis);
    for (const off of offsets) {
      const { kept, cut } = cutOf(top, axis, off);
      const [keptLo, keptHi] = span(kept, axis);
      const [cutLo, cutHi] = span(cut, axis);
      expect(keptLo).toBeCloseTo(Math.max(topLo, topLo + off), 9);
      expect(keptHi).toBeCloseTo(Math.min(topHi, topHi + off), 9);
      expect(cutLo).toBeCloseTo(off > 0 ? topHi : topLo + off, 9);
      expect(cutHi).toBeCloseTo(off > 0 ? topHi + off : topLo, 9);
    }
  });

  it('splits the block without losing any of it, the other axis untouched', () => {
    for (const off of offsets) {
      const { kept, cut } = cutOf(top, axis, off);
      expect(kept[SIZE[axis]] + cut[SIZE[axis]]).toBeCloseTo(size, 9);
      for (const piece of [kept, cut]) {
        expect(piece[other]).toBe(top[other]);
        expect(piece[SIZE[other]]).toBe(top[SIZE[other]]);
      }
    }
  });
});
