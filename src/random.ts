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

/*
 * Older generators that existing pictures were drawn from. New examples use seeded().
 */

/** The 32-bit linear congruential generator (x1664525 + 1013904223), in [0, 1), from an integer seed. */
export function seededLcg(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** The Park-Miller generator (x16807 mod 2^31 - 1), in (0, 1). The seed is an integer from 1 to 2147483646. */
export function seededParkMiller(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** Park-Miller as seededParkMiller, stretched to start at 0: (state - 1) / (2^31 - 2), in [0, 1). */
export function seededMinstd(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

/** The 32-bit xorshift generator (shifts 13, 17, 5), in (0, 1), from an integer seed. Seed 0 counts as 1. */
export function seededXorshift(seed: number): () => number {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}
