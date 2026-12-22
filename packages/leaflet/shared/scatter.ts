// Repeatable pseudo-random points, so a card draws the same shapes every time
import type { LatLngTuple } from 'leaflet';
import { seeded } from '@/random.ts';

/** `n` points inside the box `[south, west, north, east]`, from a seeded generator. */
export function scatter(n: number, box: readonly [number, number, number, number], seed = 7): LatLngTuple[] {
  const rand = seeded(seed);
  const [south, west, north, east] = box;
  return Array.from({ length: n }, () => [south + rand() * (north - south), west + rand() * (east - west)] as LatLngTuple);
}
