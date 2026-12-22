// Three Choreography: every formation places every tile, in a 0..1 order, in a different spot
import { describe, expect, it } from 'vitest';
import { FORMATIONS, layout } from '../packages/animejs/examples/three-choreography/formations.ts';

const SIDES = [14, 28]; // the card and the full view
const CASES = FORMATIONS.flatMap((f) => SIDES.map((side) => ({ name: f.name, f, side })));

describe.each(CASES)('$name at $side per row', ({ f, side }) => {
  const poses = layout(f, side);

  it('gives every instance a finite pose, a positive size and a colour', () => {
    expect(poses).toHaveLength(side * side);
    const bad = poses.filter(({ color, ...nums }) =>
      !Object.values(nums).every(Number.isFinite) || !(nums.sx > 0 && nums.sy > 0 && nums.sz > 0) || !/^#[0-9a-f]{6}$/.test(color));
    expect(bad).toEqual([]);
  });

  it('orders the instances from about 0 to about 1, never outside', () => {
    const order = poses.map((p) => p.d);
    expect(Math.min(...order)).toBeGreaterThanOrEqual(0);
    expect(Math.min(...order)).toBeLessThan(0.1);
    expect(Math.max(...order)).toBeLessThanOrEqual(1 + 1e-9);
    expect(Math.max(...order)).toBeGreaterThan(0.9);
  });

  it('spreads the instances out instead of stacking them', () => {
    const spots = new Set(poses.map((p) => [p.x, p.y, p.z].map((v) => v.toFixed(4)).join()));
    // Bloom's first rung tile starts on its strand, inside a strand tile: the one allowed overlap
    expect(spots.size).toBeGreaterThanOrEqual(poses.length - 1);
  });
});

it.each(SIDES)('Signal lines its rings up in depth, %i tiles to a ring', (side) => {
  const depths = new Map<string, number>();
  for (const { z } of layout(FORMATIONS.find((f) => f.name === 'Signal')!, side)) {
    depths.set(z.toFixed(4), (depths.get(z.toFixed(4)) ?? 0) + 1);
  }
  expect([...depths.values()]).toEqual(Array(side).fill(side));
});
