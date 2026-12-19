// Checkout-lines floor geometry: queued customers stay on the floor, and the queue spans its height
import { describe, expect, it } from 'vitest';
import { makeFloor, makePool, place, slotXY } from '../packages/d3/examples/checkout-lines/place.ts';
import type { Mode } from '../packages/d3/examples/checkout-lines/queue.ts';
import { buildRun } from '../packages/d3/examples/checkout-lines/run.ts';

const SEED = 23;
const TILLS = 4;
const modes: Mode[] = ['lines', 'snake'];

describe('queue geometry', () => {
  const run = buildRun({ tills: TILLS, rho: 0.85, seed: SEED });
  const sizes = [[150, 90], [160, 120], [240, 90], [340, 102], [270, 140], [560, 320], [600, 440], [800, 340]] as const;

  it('keeps every waiting customer inside the floor at card and full-view sizes, at several tills', () => {
    for (const [w, h] of sizes) {
      for (const mode of modes) {
        const shop = run.shops[mode];
        const floor = makeFloor(w, h, mode, TILLS, shop.waiting);
        const pool = makePool(shop.occupancy, TILLS);
        const lo = { i: 0, t: 0 };
        let seen = 0;
        for (let t = 20; t < run.length; t += 3.7) {
          place(floor, run.a.at, shop.served, t, pool, lo);
          for (let k = 0; k < pool.n; k++) {
            // Past the half-minute walk in from the door, which starts outside the floor.
            if (pool.kind[k] !== 0 || (pool.waited[k] ?? 0) < 0.6) continue;
            seen++;
            expect(pool.x[k]).toBeGreaterThanOrEqual(0);
            expect(pool.x[k]).toBeLessThanOrEqual(w);
            expect(pool.y[k]).toBeGreaterThanOrEqual(0);
            expect(pool.y[k]).toBeLessThanOrEqual(h);
          }
        }
        expect(seen).toBeGreaterThan(20);
      }
    }
  });

  it('puts the queue in most of the floor height: the rope and lanes reach down toward the bottom strip', () => {
    for (const [w, h] of sizes) {
      const snake = makeFloor(w, h, 'snake', TILLS, run.shops.snake.waiting);
      const lowest = Math.max(...snake.rope.map((p) => p[1]));
      expect(lowest).toBeLessThanOrEqual(h);
      expect(lowest - snake.snakeY).toBeGreaterThan((h - snake.snakeY) * 0.3);
      const lines = makeFloor(w, h, 'lines', TILLS, run.shops.lines.waiting);
      expect(lines.laneEnd).toBeGreaterThan(h * 0.7);
      expect(lines.laneEnd).toBeLessThanOrEqual(h);
    }
  });

  it('winds a long snake in rows and folds a long lane, still inside the floor', () => {
    const snake = makeFloor(160, 120, 'snake', 3, 60);
    expect(snake.rope.length).toBeGreaterThan(4);
    const lines = makeFloor(160, 100, 'lines', 6, 40);
    expect(lines.cols).toBeGreaterThan(1);
    const out = [0, 0];
    for (const f of [snake, lines]) {
      for (let s = 0; s < 120; s += 0.37) {
        slotXY(f, 5, s, out);
        expect(out[0]).toBeGreaterThanOrEqual(0);
        expect(out[0]).toBeLessThanOrEqual(160);
        expect(out[1]).toBeGreaterThan(0);
        expect(out[1]).toBeLessThanOrEqual(f.h);
      }
    }
  });
});
