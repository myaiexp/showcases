// The puzzle's seeded dice and the shuffled bag the board refills from
import { seeded } from '@/random.ts';

export interface Rng {
  /** A float in [0, 1). */
  next(): number;
  /** An integer in [0, n). */
  int(n: number): number;
}

export function makeRng(seed: number): Rng {
  const next = seeded(seed);
  return { next, int: (n) => Math.floor(next() * n) };
}

export function shuffle<T>(items: T[], rng: Rng): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    [items[i], items[j]] = [items[j]!, items[i]!];
  }
  return items;
}

/** Hands out creature kinds from shuffled sets, so every kind turns up evenly. */
export interface Bag {
  draw(): number;
}

export function makeBag(rng: Rng, kinds: number, copies = 2): Bag {
  let pool: number[] = [];
  return {
    draw() {
      if (pool.length === 0) {
        for (let c = 0; c < copies; c++) for (let k = 0; k < kinds; k++) pool.push(k);
        pool = shuffle(pool, rng);
      }
      return pool.pop()!;
    },
  };
}
