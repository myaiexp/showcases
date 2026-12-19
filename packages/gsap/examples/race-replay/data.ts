// Race Replay: the eight runners, their generated pace profiles and the lookups the replay is read from
export const MARATHON_KM = 42.195;

export interface Runner {
  /** Bib number, 1-8 (also the key that follows the runner). */
  n: number;
  name: string;
  code: string;
  color: string;
  /** Finish time in race seconds. */
  finish: number;
  /** Distance fraction at i / STEPS of the course. */
  times: number[];
  /** `M0,0 L x,y ...`: distance fraction (y) over time fraction (x), the CustomEase data. */
  curve: string;
}

const STEPS = 84;

interface Profile {
  name: string;
  code: string;
  color: string;
  finish: number;
  /** Positive: starts fast and fades; negative: negative split. */
  split: number;
  /** Surge amplitude, frequency and phase. */
  surge: [number, number, number];
  /** Late fade: a "wall" after 32 km. */
  wall: number;
}

const PROFILES: Profile[] = [
  { name: 'Wanjala', code: 'KEN', color: '#e63946', finish: 7392, split: 0.0, surge: [0.012, 3, 0.1], wall: 0 },
  { name: 'Tadesse', code: 'ETH', color: '#2a9d8f', finish: 7399, split: -0.045, surge: [0.008, 2, 0.4], wall: 0 },
  { name: 'Marchetti', code: 'ITA', color: '#3a86ff', finish: 7468, split: 0.058, surge: [0.01, 4, 0.7], wall: 0.025 },
  { name: 'Sakamoto', code: 'JPN', color: '#f4a261', finish: 7431, split: 0.012, surge: [0.022, 2.5, 0.2], wall: 0 },
  { name: 'Lindqvist', code: 'SWE', color: '#8338ec', finish: 7486, split: 0.03, surge: [0.014, 3.5, 0.9], wall: 0.01 },
  { name: 'Okafor', code: 'NGA', color: '#06a77d', finish: 7413, split: -0.028, surge: [0.026, 2, 0.6], wall: 0 },
  { name: 'Duarte', code: 'POR', color: '#ff006e', finish: 7515, split: 0.075, surge: [0.012, 5, 0.3], wall: 0.04 },
  { name: 'Halvorsen', code: 'NOR', color: '#1b4965', finish: 7452, split: -0.015, surge: [0.018, 3, 0.8], wall: 0 },
];

const smooth = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Pace (time per distance, 1 = average) at distance fraction d. */
function pace(p: Profile, d: number): number {
  const [amp, freq, phase] = p.surge;
  return 1 + p.split * (2 * d - 1) + amp * Math.sin(2 * Math.PI * (freq * d + phase)) + p.wall * smooth(0.76, 0.95, d);
}

/** Builds the eight runners: cumulative time at each half kilometre, and the ease curve of the same. */
export function buildRunners(): Runner[] {
  return PROFILES.map((p, i) => {
    const cum = [0];
    for (let s = 1; s <= STEPS; s++) {
      const a = pace(p, (s - 1) / STEPS);
      const b = pace(p, s / STEPS);
      cum.push(cum[s - 1]! + (a + b) / 2);
    }
    const total = cum[STEPS]!;
    const times = cum.map((c) => (c / total) * p.finish);
    let curve = 'M0,0';
    for (let s = 1; s <= STEPS; s++) curve += ` L${(cum[s]! / total).toFixed(5)},${(s / STEPS).toFixed(5)}`;
    return { n: i + 1, name: p.name, code: p.code, color: p.color, finish: p.finish, times, curve };
  });
}

/** Distance fraction (0-1) the runner has covered after `t` race seconds. */
export function distAt(r: Runner, t: number): number {
  if (t <= 0) return 0;
  if (t >= r.finish) return 1;
  let lo = 0;
  let hi = STEPS;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (r.times[mid]! <= t) lo = mid;
    else hi = mid;
  }
  const t0 = r.times[lo]!;
  const t1 = r.times[hi]!;
  return (lo + (t - t0) / (t1 - t0)) / STEPS;
}

/** Race seconds at which the runner reaches distance fraction `d`. */
export function timeAt(r: Runner, d: number): number {
  const x = Math.min(1, Math.max(0, d)) * STEPS;
  const lo = Math.min(STEPS - 1, Math.floor(x));
  return r.times[lo]! + (x - lo) * (r.times[lo + 1]! - r.times[lo]!);
}

export interface RaceLabel {
  name: string;
  /** Race seconds at which the leader passes it. */
  time: number;
}

/** A label at each 10 km and the finish: the time the first runner there passes it. */
export function raceLabels(runners: Runner[]): RaceLabel[] {
  const labels: RaceLabel[] = [];
  for (let km = 10; km < MARATHON_KM; km += 10) {
    labels.push({ name: `${km}K`, time: Math.min(...runners.map((r) => timeAt(r, km / MARATHON_KM))) });
  }
  labels.push({ name: 'Finish', time: Math.min(...runners.map((r) => r.finish)) });
  return labels;
}

/** Runners ordered by position at race time `t`: furthest first, the earlier finisher on a tie. */
export function standings(runners: Runner[], t: number): Runner[] {
  return [...runners].sort((a, b) => distAt(b, t) - distAt(a, t) || a.finish - b.finish);
}

export const clock = (s: number): string => {
  const n = Math.max(0, Math.floor(s));
  const h = Math.floor(n / 3600);
  const m = Math.floor((n % 3600) / 60);
  const sec = n % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
};

export const gapText = (s: number): string => `+${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
