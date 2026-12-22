// Sample-data helpers for the bar and pictorialBar examples: a seeded random generator and a few small datasets
export { seeded } from '@/random.ts';

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** A random integer in [min, max]. */
export function between(rand: () => number, min: number, max: number): number {
  return Math.round(min + rand() * (max - min));
}
