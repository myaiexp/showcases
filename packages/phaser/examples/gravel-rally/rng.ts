// Gravel Rally: a seeded random generator and angle helper
export { seeded as rng } from '@/random.ts';

/** The shortest signed difference b - a between two angles, in -PI..PI. */
export function angleDiff(a: number, b: number): number {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  else if (d < -Math.PI) d += Math.PI * 2;
  return d;
}
