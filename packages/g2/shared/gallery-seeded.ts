// Seeded random numbers so sample data in examples is the same on every card rebuild
export { seeded } from '@/random.ts';

/** A normally distributed sample (Box-Muller) from a generator made by seeded(). */
export function normal(rng: () => number, mean = 0, sd = 1): number {
  const u = 1 - rng();
  const v = rng();
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
