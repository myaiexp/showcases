// Three invented cities with their climates, and the world: today's forecasts and the previous ones for crossfading
import { makeForecast, type Climate, type Hour } from './forecast.ts';

export interface City {
  name: string;
  region: string;
  seed: number;
  climate: Climate;
}

export const CITIES: readonly City[] = [
  {
    name: 'Harbourvik',
    region: 'Northern coast',
    seed: 4172,
    climate: { mean: 11, swing: 3.5, cover: 0.45, rainMid: 12.5, rainLen: 7, rainAmount: 0.9, wind: 17, humidity: 70 },
  },
  {
    name: 'Solmara',
    region: 'Dry plateau',
    seed: 9051,
    climate: { mean: 27, swing: 8, cover: 0.08, rainMid: 12, rainLen: 4, rainAmount: 0, wind: 9, humidity: 32 },
  },
  {
    name: 'Kaldfjell',
    region: 'High valley',
    seed: 2638,
    climate: { mean: 1, swing: 4.5, cover: 0.38, rainMid: 20.5, rainLen: 6.5, rainAmount: 0.75, wind: 12, humidity: 62 },
  },
];

export interface World {
  /** Forecasts per city, and the ones before the last refresh. */
  cur: Hour[][];
  prev: Hour[][];
  round: number;
}

const roll = (round: number): Hour[][] => CITIES.map((c) => makeForecast(c.seed + round * 977, c.climate));

export function createWorld(): World {
  const cur = roll(0);
  return { cur, prev: cur, round: 0 };
}

/** A refresh: new forecasts, the old ones kept so the scene can crossfade. */
export function rerollWorld(w: World): void {
  w.prev = w.cur;
  w.round++;
  w.cur = roll(w.round);
}
