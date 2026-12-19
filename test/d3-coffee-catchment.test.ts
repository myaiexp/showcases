// Coffee catchment model: seeded city, Voronoi shares, best response, Hotelling measure
import { describe, expect, it } from 'vitest';
import {
  bestCell,
  bestResponse,
  bunched,
  centroid,
  meanDistance,
  otherDistances2,
  residents,
  scatter,
  scoreGrid,
  shares,
  type Shop,
} from '../packages/d3/examples/coffee-catchment/market.ts';

const N = 4000;
const res = residents(77, N);
const shops = scatter(5, 6);

describe('residents', () => {
  it('is deterministic for a seed, different for another, and inside the unit square', () => {
    expect(residents(77, N)).toEqual(res);
    expect(residents(78, N)).not.toEqual(res);
    expect(res).toHaveLength(2 * N);
    for (const v of res) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });

  it('is denser at the centre than in a far corner', () => {
    const within = (cx: number, cy: number): number => {
      let k = 0;
      for (let i = 0; i < N; i++) if (Math.hypot((res[2 * i] as number) - cx, (res[2 * i + 1] as number) - cy) < 0.12) k++;
      return k;
    };
    expect(within(0.5, 0.47)).toBeGreaterThan(5 * within(0.95, 0.05));
  });
});

describe('shares', () => {
  it('sum to the population and are deterministic', () => {
    const counts = shares(res, shops);
    expect(counts.reduce((a, b) => a + b, 0)).toBe(N);
    expect(shares(res, shops)).toEqual(counts);
  });

  it('give a lone shop everyone', () => {
    expect(shares(res, [[0.5, 0.5]])).toEqual([N]);
  });
});

describe('scoreGrid and bestResponse', () => {
  it('scores a cell as the residents who would walk there instead of to the others', () => {
    const g = 10;
    const out = new Float64Array(g * g);
    scoreGrid(res, otherDistances2(res, shops, 0), g, out);
    for (const k of [0, 13, 55, 99]) {
      const at: Shop = [((k % g) + 0.5) / g, (Math.floor(k / g) + 0.5) / g];
      const moved = shops.map((s, j) => (j === 0 ? at : s));
      expect(out[k]).toBe(shares(res, moved)[0]);
    }
  });

  it('never lowers a shop score', () => {
    for (let i = 0; i < shops.length; i++) {
      const spot = bestResponse(res, shops, i, 30);
      const moved = shops.map((s, j) => (j === i ? spot : s));
      expect(shares(res, moved)[i] as number).toBeGreaterThanOrEqual(shares(res, shops)[i] as number);
    }
  });

  it('is deterministic and finds the best cell of the grid', () => {
    expect(bestResponse(res, shops, 2)).toEqual(bestResponse(res, shops, 2));
    const out = new Float64Array(25);
    out[7] = 3;
    out[12] = 9;
    expect(bestCell(out, 5)).toEqual({ at: [0.5, 0.5], score: 9 });
  });

  it('pulls a shop on a quiet edge toward the people', () => {
    const start: Shop[] = [[0.05, 0.05], [0.9, 0.2], [0.2, 0.9]];
    const spot = bestResponse(res, start, 0, 40);
    const c = centroid(res);
    expect(Math.hypot(spot[0] - c[0], spot[1] - c[1])).toBeLessThan(Math.hypot(0.05 - c[0], 0.05 - c[1]));
  });
});

describe('crowding', () => {
  it('shops that all take best responses end up nearer the centre', () => {
    const c = centroid(res);
    let now = scatter(11, 6);
    const start = meanDistance(now, c);
    for (let round = 0; round < 5; round++) {
      for (let i = 0; i < now.length; i++) {
        const spot = bestResponse(res, now, i);
        now = now.map((s, j) => (j === i ? spot : s));
      }
    }
    expect(meanDistance(now, c)).toBeLessThan(start);
  });

  it('says bunched only when the distance has fallen enough', () => {
    expect(bunched(0.4, 0.2)).toBe(true);
    expect(bunched(0.4, 0.3)).toBe(false);
    expect(bunched(0, 0)).toBe(false);
  });

  it('scatters apart and deterministically', () => {
    expect(scatter(5, 6)).toEqual(shops);
    expect(shops).toHaveLength(6);
  });
});
