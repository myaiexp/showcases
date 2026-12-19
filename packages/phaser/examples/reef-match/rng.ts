// A small seeded random generator and the shuffled bag the board refills from

export interface Rng {
  /** A float in [0, 1). */
  next(): number;
  /** An integer in [0, n). */
  int(n: number): number;
}

/** mulberry32: tiny, fast and good enough for a puzzle's dice. */
export function makeRng(seed: number): Rng {
  let s = seed >>> 0;
  const next = (): number => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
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
