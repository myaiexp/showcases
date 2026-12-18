// Palette, seeded random numbers and invented place names for the transit map
export const INK = '#1c2430';
export const GROUND = '#f4f0e6';
export const WATER = '#cfe3ee';
/** Bold line colours; the last one is kept for the line under construction. */
export const LINE_COLORS = ['#e63232', '#1f6fe0', '#12a65a', '#ff9a1f', '#8b45d1', '#0fa5b3', '#d7307e'] as const;

export type Rand = () => number;

/** A small seeded generator (mulberry32): the same seed always draws the same city. */
export function mulberry32(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T>(r: Rand, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;

const CITY_A = ['Val', 'Mor', 'Kel', 'Tor', 'Bel', 'Sau', 'Nor', 'Ost', 'Hal', 'Ren', 'Cal', 'Dun', 'Fer', 'Lun', 'Ser', 'Tav'];
const CITY_B = ['a', 'e', 'o', 'an', 'en', 'or', 'i'];
const CITY_C = ['dor', 'mere', 'vik', 'stad', 'polis', 'ford', 'ham', 'grad', 'ia', 'heim', 'wen', 'ara'];

/** An invented city name from seeded syllables. */
export function cityName(r: Rand): string {
  return pick(r, CITY_A) + (r() < 0.55 ? pick(r, CITY_B) : '') + pick(r, CITY_C);
}

const FIRST = [
  'North', 'South', 'East', 'West', 'Ash', 'Bram', 'Cor', 'Dun', 'Elm', 'Fen', 'Gran', 'Hol', 'Kes', 'Lin',
  'Mar', 'Oak', 'Pen', 'Rav', 'Sel', 'Thorn', 'Wick', 'Alder', 'Birch', 'Cliff', 'Hart', 'Moss', 'Stan', 'Wren',
];
const SECOND = ['gate', 'field', 'bridge', 'wick', 'port', 'ford', 'mere', 'haven', 'side', 'hill', 'cross', 'well', 'bury', 'park', 'dale', 'wood', 'stead'];
const SINGLE = [
  'Harbour', 'Market', 'Central', 'Old Town', 'Riverside', 'Cathedral', 'Museum', 'Docks', 'University', 'Lakeview',
  'Foundry', 'Observatory', 'Mill Lane', 'Royal Square', 'Arena', 'Botanics', 'Palace', 'Embankment',
];

/** `n` distinct station names. */
export function stationNames(r: Rand, n: number): string[] {
  const used = new Set<string>();
  const singles = [...SINGLE].sort(() => r() - 0.5);
  while (used.size < n) {
    const name = r() < 0.3 && singles.length > 0 ? singles.pop()! : pick(r, FIRST) + pick(r, SECOND);
    used.add(name);
  }
  return [...used];
}
