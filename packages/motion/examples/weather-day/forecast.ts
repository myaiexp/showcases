// Forecast generation from a seed, and sampling of it between hours and between cities
import { clamp, lerp, LAST_HOUR } from './logic.ts';

export interface Hour {
  temp: number;
  cover: number;
  rain: number;
  wind: number;
  humidity: number;
}
export type Key = keyof Hour;

export interface Climate {
  /** Mean daily temperature, °C, and the swing between night and afternoon. */
  mean: number;
  swing: number;
  /** Base cloud cover 0 to 1. */
  cover: number;
  /** Rain: the hour it peaks, how long it lasts, how hard 0 to 1 (0 is a dry day). */
  rainMid: number;
  rainLen: number;
  rainAmount: number;
  wind: number;
  humidity: number;
}

/** A small deterministic generator (mulberry32). */
export function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Twenty-four hours of weather for a climate; the same seed gives the same day. */
export function makeForecast(seed: number, c: Climate): Hour[] {
  const r = rng(seed);
  const p1 = r() * Math.PI * 2;
  const p2 = r() * Math.PI * 2;
  const p3 = r() * Math.PI * 2;
  const mid = c.rainMid + (r() - 0.5) * 3;
  const half = (c.rainLen + (r() - 0.5) * 2) / 2;
  const amount = c.rainAmount * (0.85 + r() * 0.3);
  return Array.from({ length: LAST_HOUR + 1 }, (_, h) => {
    const w = (h / 24) * Math.PI * 2;
    // A smooth bump around the rain's peak: 1 at `mid`, 0 beyond `half` hours.
    const x = clamp(1 - Math.abs(h - mid) / half, 0, 1);
    const bump = x * x * (3 - 2 * x);
    const rain = clamp(bump * amount, 0, 1);
    const drift = Math.sin(w + p1) * 0.2 + Math.sin(w * 2.3 + p2) * 0.12;
    const cover = clamp(c.cover + drift + rain * 0.55, 0, 1);
    const temp = c.mean + c.swing * Math.cos(((h - 15) / 24) * Math.PI * 2) - rain * 2.5 + Math.sin(w * 3 + p3) * 0.6;
    const wind = Math.max(1, c.wind * (0.8 + 0.3 * Math.sin(w + p2)) + rain * 7);
    const humidity = clamp(c.humidity + cover * 22 - (temp - c.mean) * 1.4 + rain * 12, 20, 99);
    return { temp, cover, rain, wind, humidity };
  });
}

/** One value at a fractional hour, linear between the neighbouring hours. */
export function sampleHour(f: readonly Hour[], hour: number, key: Key): number {
  const h = clamp(hour, 0, LAST_HOUR);
  const i = Math.floor(h);
  const a = f[i]![key];
  const b = f[Math.min(LAST_HOUR, i + 1)]![key];
  return lerp(a, b, h - i);
}

/** One value at a fractional hour and a fractional city (`pos` 1.4 is 40% of the way from city 1 to 2). */
export function sampleCities(cities: readonly (readonly Hour[])[], hour: number, pos: number, key: Key): number {
  const p = clamp(pos, 0, cities.length - 1);
  const i = Math.floor(p);
  const a = sampleHour(cities[i]!, hour, key);
  if (i + 1 >= cities.length) return a;
  return lerp(a, sampleHour(cities[i + 1]!, hour, key), p - i);
}

export type Condition = 'clear' | 'partly' | 'cloudy' | 'rain';

export function conditionOf(cover: number, rain: number): Condition {
  if (rain > 0.25) return 'rain';
  if (cover > 0.62) return 'cloudy';
  if (cover > 0.32) return 'partly';
  return 'clear';
}

export const CONDITION_LABEL: Record<Condition, string> = { clear: 'Clear', partly: 'Partly cloudy', cloudy: 'Overcast', rain: 'Rain' };

/** The chance of rain shown for an hour, in percent. */
export const rainChance = (cover: number, rain: number): number => Math.round(clamp(rain * 1.05 + cover * 0.18 - 0.08, 0, 1) * 100);

/** What the air feels like: wind chill when cold, a little extra when it is humid and warm. */
export function feelsLike(temp: number, wind: number, humidity: number): number {
  const chill = temp < 12 ? -wind * 0.12 : 0;
  const muggy = temp > 22 ? (humidity - 40) * 0.03 : 0;
  return temp + chill + muggy;
}
