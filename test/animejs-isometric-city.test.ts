// Isometric City: every seed gives a complete grid with a drivable ring road and lots to build on
import { describe, expect, it } from 'vitest';
import { MAX_FLOORS, generateCity } from '../packages/animejs/examples/isometric-city/city.ts';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

describe.each([6, 9])('a city of %i × %i tiles', (n) => {
  const cities = SEEDS.map((seed) => generateCity(seed, n));

  it('is the same for the same seed and differs between seeds', () => {
    expect(generateCity(5, n)).toEqual(cities[4]);
    expect(cities[4]!.cells).not.toEqual(cities[5]!.cells);
  });

  it('fills the grid in row-major order', () => {
    const want = Array.from({ length: n * n }, (_, i) => [i, i % n, Math.floor(i / n)]);
    for (const { cells } of cities) expect(cells.map(({ i, c, r }) => [i, c, r])).toEqual(want);
  });

  it('keeps the ring road on the grid with a block inside it, and roads exactly along its lines', () => {
    const faults: string[] = [];
    for (const { seed, cells, loop: { c0, c1, r0, r1 } } of cities) {
      if (!(c0 >= 0 && c1 < n && r0 >= 0 && r1 < n && c1 - c0 >= 3 && r1 - r0 >= 3)) faults.push(`${seed} ring`);
      for (const { c, r, kind, road } of cells) {
        const want = `${r === r0 || r === r1 ? 'x' : ''}${c === c0 || c === c1 ? 'y' : ''}`;
        if (road !== want || (kind === 'road') !== (want !== '')) faults.push(`${seed} tile ${c},${r}: ${kind} '${road}'`);
      }
    }
    expect(faults).toEqual([]);
  });

  it('always leaves empty lots to tap', () => {
    const fewest = Math.min(...cities.map(({ cells }) => cells.filter((k) => k.kind === 'lot').length));
    expect(fewest).toBeGreaterThanOrEqual(Math.round(n / 3));
  });

  it('gives floors only to buildings and trees only to parks, all inside their tile', () => {
    const faults: string[] = [];
    for (const { seed, cells } of cities) {
      for (const { i, kind, floors, trees } of cells) {
        const floorsOk = kind === 'building' ? Number.isInteger(floors) && floors >= 1 && floors <= MAX_FLOORS : floors === 0;
        const treesOk = kind === 'park' ? trees.length >= 2 : trees.length === 0;
        const inside = trees.every(({ x, y }) => x > 0 && x < 1 && y > 0 && y < 1);
        if (!floorsOk || !treesOk || !inside) faults.push(`${seed} tile ${i}: ${kind}, ${floors} floors, ${trees.length} trees`);
      }
    }
    expect(faults).toEqual([]);
  });
});
