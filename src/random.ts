// Seeded random numbers, so sample data and drawings are the same on every mount

/**
 * A repeatable stand-in for Math.random (mulberry32): the same integer seed always gives the same
 * numbers in [0, 1). Its output is fixed for good, because galleries' pictures are drawn from it.
 */
export function seeded(seed = 1): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
