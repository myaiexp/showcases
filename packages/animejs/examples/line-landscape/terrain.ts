// Seeded generator: five ridge lines with contours and hatching, a sun, a lake, clouds, stars, birds
import { utils } from 'animejs';
import { PALETTES, type Palette, type Tod } from './palette.ts';

export const W = 1000;
export const H = 600;
export const LAKE = 452;
export const RANGES = 5;
export const CONTOURS = 3;
export const RIPPLES = 18;
export const CLOUDS = 5;
export const BIRDS = 5;
export const PER_RANGE = CONTOURS + 3; // fill, ridge, contours, hatch
const SAMPLES = 48; // every ridge has the same point count, so svg.morphTo lines them up
const TEETH = 84;
const X0 = -100;
const X1 = 1100;
const STARS = 40;

const BASE = [262, 308, 352, 392, 426];
const AMP = [125, 108, 88, 66, 46];
const SUN_R: Record<Tod, number> = { dawn: 60, noon: 36, dusk: 68, night: 32 };

export interface Landscape {
  seed: number;
  tod: Tod;
  palette: Palette;
  /** Every morphable path's `d`, in scene order: per range, then ripples, clouds, stars. */
  paths: string[];
  sun: { x: number; y: number; scale: number };
  birds: { x: number; y: number }[];
}

type Pt = [number, number];
const n1 = (v: number): number => Math.round(v * 10) / 10;
const line = (pts: Pt[]): string => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${n1(x)} ${n1(y)}`).join(' ');

const makeHeight = (r: (a: number, b: number) => number, k: number): ((x: number) => number) => {
  const peak = r(280, 460) * (1 - k * 0.08);
  const phase = [r(0, 6.28), r(0, 6.28), r(0, 6.28), r(0, 6.28)];
  const hero = { c: r(240, 760), s: r(80, 170), a: k < 3 ? r(0.25, 0.55) : r(0.05, 0.15) };
  const weight = [0.5, 0.27, 0.15, 0.08];
  return (x) => {
    let v = 0;
    for (let o = 0; o < 4; o++) v += weight[o]! * (1 - Math.abs(Math.sin((Math.PI * x) / (peak / 2.1 ** o) + phase[o]!)));
    return Math.min(1, v * 0.78 + hero.a * Math.exp(-(((x - hero.c) / hero.s) ** 2)));
  };
};

const rangeShape = (r: (a: number, b: number) => number, k: number): { paths: string[]; at: (x: number) => number } => {
  const h = makeHeight(r, k);
  const xs = Array.from({ length: SAMPLES }, (_, i) => X0 + ((X1 - X0) * i) / (SAMPLES - 1));
  const ys = xs.map((x) => BASE[k]! - AMP[k]! * h(x));
  const at = (x: number): number => {
    const f = Math.min(SAMPLES - 1.001, Math.max(0, ((x - X0) / (X1 - X0)) * (SAMPLES - 1)));
    const i = Math.floor(f);
    return ys[i]! + (ys[i + 1]! - ys[i]!) * (f - i);
  };
  const ridge: Pt[] = xs.map((x, i) => [x, ys[i]!]);
  const fill = `${line(ridge)} L${X1} ${LAKE + 40} L${X0} ${LAKE + 40} Z`;
  const spacing = 12 + k * 3;
  const contours = Array.from({ length: CONTOURS }, (_, j) => {
    const wob = r(0, 6.28);
    return line(ridge.map(([x, y]): Pt => [x, y + (j + 1) * spacing + 5 * Math.sin(x / 70 + wob + j)]));
  });
  // Hatching: teeth hang from the ridge, long where it descends to the right (the shaded side).
  const hatch: Pt[] = [];
  const step = (X1 - X0) / TEETH;
  for (let t = 0; t < TEETH; t++) {
    const x = X0 + t * step;
    const slope = (at(x + 8) - at(x - 8)) / 16;
    const len = Math.min(16 + k * 3, Math.max(0, slope * 48 * r(0.6, 1.4)));
    hatch.push([x, at(x)], [x + 4, at(x + 4) + len]);
  }
  return { paths: [fill, line(ridge), ...contours, line(hatch)], at };
};

export const generate = (seed: number, tod: Tod): Landscape => {
  const rnd = utils.createSeededRandom(seed + 1);
  const r = (a: number, b: number): number => rnd(a, b, 3);
  const paths: string[] = [];
  const tops: ((x: number) => number)[] = [];
  for (let k = 0; k < RANGES; k++) {
    const s = rangeShape(r, k);
    paths.push(...s.paths);
    tops.push(s.at);
  }

  // Everything below draws the same random numbers whatever the time of day, so changing it keeps the terrain.
  const sunX = r(330, 670);
  const sunJitter = r(0, 1);
  const R = SUN_R[tod];
  const top = Math.min(...tops.map((at) => at(sunX)));
  const sunY =
    tod === 'dawn' ? top - R * 0.1
    : tod === 'dusk' ? Math.max(R + 10, top - R * 0.55)
    : Math.max(R + 16, Math.min(85 + sunJitter * 45, top - R - 14));

  // Lake: the first line is the shore; odd ones lie under the sun as its reflection.
  const ripples: string[] = [];
  for (let i = 0; i < RIPPLES; i++) {
    if (i === 0) {
      ripples.push(line([[X0, LAKE], [X1, LAKE]]));
      continue;
    }
    const y = LAKE + 10 + ((i - 1) / (RIPPLES - 2)) ** 1.4 * (H - LAKE - 22);
    const reflect = i % 2 === 1;
    const len = reflect ? R * 2 * (1 - (i / RIPPLES) * 0.55) * r(0.55, 1) : r(30, 110) * (0.7 + (i / RIPPLES) * 0.8);
    const cx = reflect ? sunX + r(-0.2, 0.2) * R : r(60, 940);
    ripples.push(line([[cx - len / 2, y], [cx + len / 2, y]]));
  }
  const clouds = Array.from({ length: CLOUDS }, () => {
    const x = r(-50, 800);
    const y = r(60, 200);
    return line([[x, y], [x + r(90, 230), y]]);
  });
  const stars = Array.from({ length: STARS }, () => {
    const x = r(0, W);
    const y = r(20, 250);
    return `M${n1(x - 2.5)} ${n1(y)} L${n1(x + 2.5)} ${n1(y)} M${n1(x)} ${n1(y - 2.5)} L${n1(x)} ${n1(y + 2.5)}`;
  }).join(' ');

  const bx = r(260, 740);
  const by = r(120, 230);
  const birds = Array.from({ length: BIRDS }, (_, i) => ({
    x: bx + (i - 2) * r(30, 48),
    y: by + Math.abs(i - 2) * r(10, 22) + r(-8, 8),
  }));

  return {
    seed,
    tod,
    palette: PALETTES[tod],
    paths: [...paths, ...ripples, ...clouds, stars],
    sun: { x: sunX, y: sunY, scale: R / 70 },
    birds,
  };
};
