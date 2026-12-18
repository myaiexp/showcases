// The six emblems as plain data: palettes, generated outlines (polar curves), ray and dot layouts
export interface Palette {
  bg: string;
  bg2: string;
  ink: string;
  fill: string;
  glow: string;
}

export interface Emblem {
  name: string;
  title: string;
  motto: string;
  palette: Palette;
  glyph: string;
  ringA: string;
  ringB: string;
  rays: { count: number; from: number; len: number; alt: number; turn: number };
  dots: { count: number; radius: number; size: number; turn: number };
}

export const RAY_POOL = 36;
export const DOT_POOL = 12;
export const RAY_INNER = 66;

const SAMPLES = 120;
const TAU = Math.PI * 2;
const r1 = (n: number): number => Math.round(n * 10) / 10;

// A closed outline from a radius function of t (0..1 round the shape). t = 0 is the top, so
// every emblem's path starts at the same point and morphs line up without twisting.
const outline = (radius: (t: number) => number): string => {
  let d = '';
  for (let i = 0; i < SAMPLES; i++) {
    const t = i / SAMPLES;
    const a = t * TAU - Math.PI / 2;
    const r = radius(t);
    d += `${i ? 'L' : 'M'}${r1(r * Math.cos(a))} ${r1(r * Math.sin(a))} `;
  }
  return `${d}Z`;
};

const frac = (x: number): number => x - Math.floor(x);
// Sharp star: n tips between an inner and outer radius.
const star = (n: number, inner: number, outer: number) => (t: number): number =>
  inner + (outer - inner) * (1 - Math.abs(2 * frac(t * n + 0.5) - 1));
// Regular polygon with n corners (a corner at the top).
const poly = (n: number, R: number) => (t: number): number =>
  (R * Math.cos(Math.PI / n)) / Math.cos((frac(t * n) - 0.5) * (TAU / n));
// Smooth scalloped circle (n lobes) of mean radius R.
const lobes = (n: number, R: number, amp: number) => (t: number): number => R + amp * Math.cos(t * TAU * n);

export const EMBLEMS: Emblem[] = [
  {
    name: 'Vesper',
    title: 'VESPER OBSERVATORY',
    motto: 'WE KEEP THE EVENING WATCH',
    palette: { bg: '#0b1630', bg2: '#1b2c58', ink: '#e8c670', fill: '#d9a441', glow: '#fff1c2' },
    glyph: outline(star(8, 14, 38)),
    ringA: outline(lobes(8, 49, 2.5)),
    ringB: outline(lobes(0, 58, 0)),
    rays: { count: 16, from: 0, len: 12, alt: 8, turn: 0 },
    dots: { count: 4, radius: 78, size: 3.2, turn: 45 },
  },
  {
    name: 'Salt Lamps',
    title: 'GUILD OF SALT LAMPS',
    motto: 'LIGHT KEPT FOR THE LONG ROAD',
    palette: { bg: '#07262a', bg2: '#0f4a4d', ink: '#ff9d7a', fill: '#f4694a', glow: '#ffe3d1' },
    glyph: outline(poly(6, 33)),
    ringA: outline(poly(6, 48)),
    ringB: outline(lobes(12, 59, 3)),
    rays: { count: 12, from: 6, len: 9, alt: 0, turn: 15 },
    dots: { count: 6, radius: 76, size: 3.6, turn: 0 },
  },
  {
    name: 'Long Night',
    title: 'ORDER OF THE LONG NIGHT',
    motto: 'WHAT SLEEPS IS NEVER LOST',
    palette: { bg: '#1a0f2b', bg2: '#3a2158', ink: '#d9d4ee', fill: '#a58bdc', glow: '#ffffff' },
    glyph: outline(lobes(3, 28, 12)),
    ringA: outline(lobes(0, 47, 0)),
    ringB: outline(lobes(5, 58, 4)),
    rays: { count: 30, from: 0, len: 14, alt: 7, turn: 6 },
    dots: { count: 3, radius: 76, size: 4.4, turn: 90 },
  },
  {
    name: 'Harvest',
    title: 'HARVEST MOON SEASON',
    motto: 'GATHERED IN, GIVEN BACK',
    palette: { bg: '#10281a', bg2: '#25502e', ink: '#f2c35b', fill: '#e08a2e', glow: '#fff0b8' },
    glyph: outline(lobes(5, 27, 11)),
    ringA: outline(lobes(10, 48, 3.2)),
    ringB: outline(lobes(0, 58, 0)),
    rays: { count: 10, from: 4, len: 16, alt: 6, turn: 18 },
    dots: { count: 10, radius: 78, size: 2.4, turn: 0 },
  },
  {
    name: 'Solstice',
    title: 'WINTER SOLSTICE WARDEN',
    motto: 'THE SHORTEST DAY, THE LONGEST VIGIL',
    palette: { bg: '#0a1f3d', bg2: '#16457a', ink: '#bfe8ff', fill: '#6ec4f5', glow: '#ffffff' },
    glyph: outline(star(12, 22, 38)),
    ringA: outline(poly(12, 49)),
    ringB: outline(lobes(0, 58, 0)),
    rays: { count: 36, from: 2, len: 9, alt: 5, turn: 0 },
    dots: { count: 12, radius: 78, size: 2, turn: 15 },
  },
  {
    name: 'Cartographers',
    title: "CARTOGRAPHERS' LODGE",
    motto: 'EVERY EDGE IS AN INVITATION',
    palette: { bg: '#241613', bg2: '#4a2a21', ink: '#f1dfc0', fill: '#c4562f', glow: '#ffe9c4' },
    glyph: outline(poly(4, 38)),
    ringA: outline(lobes(4, 49, 3)),
    ringB: outline(poly(8, 59)),
    rays: { count: 8, from: 14, len: 20, alt: 0, turn: 0 },
    dots: { count: 8, radius: 76, size: 3, turn: 22.5 },
  },
];

const pol = (r: number, deg: number): [number, number] => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [r1(r * Math.cos(a)), r1(r * Math.sin(a))];
};

// Where ray i of the pool sits for an emblem; spare rays collapse to a point (invisible).
export const rayTarget = (e: Emblem, i: number): { x1: number; y1: number; x2: number; y2: number; opacity: number } => {
  const { count, from, len, alt, turn } = e.rays;
  const used = i < count;
  const deg = used ? turn + (i * 360) / count : (i * 360) / RAY_POOL;
  const base = RAY_INNER + from;
  const [x1, y1] = pol(base, deg);
  const [x2, y2] = pol(used ? base + len + (i % 2 ? alt : 0) : base, deg);
  return { x1, y1, x2, y2, opacity: used ? 1 : 0 };
};

export const dotTarget = (e: Emblem, i: number): { cx: number; cy: number; r: number } => {
  const { count, radius, size, turn } = e.dots;
  const used = i < count;
  const [cx, cy] = pol(radius, used ? turn + (i * 360) / count : (i * 360) / DOT_POOL);
  return { cx, cy, r: used ? size : 0 };
};
