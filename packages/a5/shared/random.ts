// Seeded random numbers and point clouds: the same sample data on every visit
import { ll, type LonLat } from './world.ts';

export { seeded as rng } from '@/random.ts';

/** A normally distributed number (mean 0, deviation 1) from a uniform generator. */
export function gauss(rand: () => number): number {
  const u = 1 - rand();
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/**
 * `n` points scattered around `center`, normally distributed with a spread of `spreadKm`
 * kilometres; longitude spread is widened by latitude so the cloud is round on the ground.
 */
export function cluster(rand: () => number, center: readonly [number, number], spreadKm: number, n: number): LonLat[] {
  const dLat = spreadKm / 111.32;
  const dLon = dLat / Math.max(0.05, Math.cos((center[1] * Math.PI) / 180));
  const out: LonLat[] = [];
  for (let i = 0; i < n; i++) out.push(ll(center[0] + gauss(rand) * dLon, center[1] + gauss(rand) * dLat));
  return out;
}

/** `n` points spread evenly over the sphere (uniform in area, not in latitude). */
export function globePoints(rand: () => number, n: number): LonLat[] {
  const out: LonLat[] = [];
  for (let i = 0; i < n; i++) {
    const lon = rand() * 360 - 180;
    const lat = (Math.asin(2 * rand() - 1) * 180) / Math.PI;
    out.push(ll(lon, lat));
  }
  return out;
}
