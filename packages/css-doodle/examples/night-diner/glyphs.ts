// Night diner: the sign's tubes as data, in a 110 x 68 board
export type Grp = 'script' | 'cup' | 'diner' | 'arrow';
export const GRPS: Grp[] = ['script', 'cup', 'diner', 'arrow'];

/** One bent glass tube. `at`/`dur` are the power-up draw in seconds; `steam` loops; `flaky` is the faulty one. */
export interface Tube {
  d: string;
  w: number;
  at: number;
  dur: number;
  steam?: boolean;
  flaky?: boolean;
}

export interface GroupDef {
  id: Grp;
  label: string;
  color: string;
  hot: string;
  glass: string;
  /** Hit box on the board: x, y, width, height. */
  box: [number, number, number, number];
  /** When the wall starts to take its colour during the power-up, in ms. */
  wash: number;
  tubes: Tube[];
}

export const BOARD = { w: 110, h: 68 };

/** Moves and scales the absolute M/L/C pairs of a path (letters only: no arcs). */
export function place(d: string, dx: number, dy: number, s = 1): string {
  const nums = d.split(/([MLCVHZ])/);
  return nums
    .map((chunk) => {
      if (/^[MLCZ]?$/.test(chunk) || !/[\d]/.test(chunk)) return chunk;
      const v = chunk.match(/-?\d*\.?\d+/g)!.map(Number);
      const out: string[] = [];
      for (let i = 0; i < v.length; i += 2) out.push(`${r2(dx + v[i]! * s)} ${r2(dy + v[i + 1]! * s)}`);
      return ` ${out.join(', ')} `;
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}
const r2 = (n: number): number => Math.round(n * 100) / 100;

// Cursive "Lola's", baseline 24, drawn at 78 wide and fitted to the board by `place`.
const SCRIPT = [
  { d: 'M 11 12 C 6 12, 3 5, 7 1 C 11 -2, 14 2, 12 8 C 10 15, 8 20, 7 23 C 6 25.5, 3 26, 3.5 23.5 C 4 21, 9 22.5, 14 23.5 C 18 24.5, 21 24, 24 23', at: 1.6, dur: 0.7 },
  { d: 'M 28 14 C 22 10, 17 15, 19 20.5 C 21 26, 28.5 24, 28.5 17 C 28.5 14.5, 28 14, 28 14 C 30 14, 32 14, 34 14', at: 2.2, dur: 0.4 },
  { d: 'M 34 14 C 38 14, 43 3, 39.5 2.5 C 36 2, 37.5 14, 40 21 C 41 23.5, 43.5 23.5, 46 21.5', at: 2.5, dur: 0.6 },
  { d: 'M 55 15 C 50 10.5, 44 14.5, 46 20.5 C 47.5 25.5, 54.5 24, 55.3 14.5 C 55.3 19, 55.5 22.5, 58 22.5 C 59 22.5, 60.5 22, 62 21', at: 3.0, dur: 0.5 },
  { d: 'M 65 3 C 65.3 5.5, 64.7 8, 63.5 10', at: 3.4, dur: 0.2 },
  { d: 'M 77 15 C 73 11, 68 14, 71.5 17.5 C 75 20, 78 22, 75.5 25.5 C 73.5 28, 69 26.5, 67.5 24', at: 3.5, dur: 0.5 },
];

// Block capitals, 9 tall; the E is the faulty tube.
const CAPS = [
  { d: 'M 0 0 H 3 C 8.5 0, 8.5 9, 3 9 H 0 Z', w: 8.5, at: 4.1, dur: 0.4 },
  { d: 'M 0 0 H 4 M 2 0 V 9 M 0 9 H 4', w: 4, at: 4.35, dur: 0.25 },
  { d: 'M 0 9 V 0 L 7 9 V 0', w: 7, at: 4.5, dur: 0.4 },
  { d: 'M 7 0 H 0 V 9 H 7 M 0 4.5 H 5.5', w: 7, at: 4.8, dur: 0.4, flaky: true },
  { d: 'M 0 9 V 0 H 4 C 9 0, 9 5, 4 5 H 0 M 4 5 L 7.5 9', w: 7.5, at: 5.1, dur: 0.4 },
];
const CAP_GAP = 3.5;

function dinerTubes(): Tube[] {
  const total = CAPS.reduce((s, c) => s + c.w, 0) + CAP_GAP * (CAPS.length - 1);
  let x = 71 - total / 2;
  return CAPS.map((c) => {
    const t: Tube = { d: capPath(c.d, x, 39), w: 1.25, at: c.at, dur: c.dur, flaky: c.flaky };
    x += c.w + CAP_GAP;
    return t;
  });
}
/** Caps use H/V commands, so they are shifted by hand: absolute commands only. */
function capPath(d: string, dx: number, dy: number): string {
  let x = 0;
  let y = 0;
  const out: string[] = [];
  for (const m of d.matchAll(/([MLHVCZ])([^MLHVCZ]*)/g)) {
    const c = m[1]!;
    const v = (m[2] ?? '').match(/-?\d*\.?\d+/g)?.map(Number) ?? [];
    if (c === 'Z') out.push('Z');
    else if (c === 'H') (x = v[0]!), out.push(`L ${r2(dx + x)} ${r2(dy + y)}`);
    else if (c === 'V') (y = v[0]!), out.push(`L ${r2(dx + x)} ${r2(dy + y)}`);
    else {
      const pts: string[] = [];
      for (let i = 0; i < v.length; i += 2) pts.push(`${r2(dx + v[i]!)} ${r2(dy + v[i + 1]!)}`);
      [x, y] = [v[v.length - 2]!, v[v.length - 1]!];
      out.push(`${c} ${pts.join(', ')}`);
    }
  }
  return out.join(' ');
}

export const ARROW_BULBS = Array.from({ length: 12 }, (_, i) => ({ x: 42.6 + i * 4.5, y: 57 }));
export const ARROW_BULBS_AT = 6.7;

export const GROUP_DEFS: Record<Grp, GroupDef> = {
  script: {
    id: 'script',
    label: 'Script',
    color: '#ff4f8b',
    hot: '#ffe6ef',
    glass: '#3b2131',
    box: [32, 1, 76, 31],
    wash: 1800,
    tubes: SCRIPT.map((t, i) => ({ d: place(i ? place(t.d, 4, 0) : t.d, 33, 3, 0.88), w: 1.35, at: t.at, dur: t.dur })),
  },
  cup: {
    id: 'cup',
    label: 'Cup',
    color: '#3de9ff',
    hot: '#e3fcff',
    glass: '#143840',
    box: [3, 3, 33, 55],
    wash: 300,
    tubes: [
      { d: '@arc(r: 10 2.4; at: 17 29)', w: 1.4, at: 0, dur: 0.5 },
      { d: 'M 7 29 C 7 43, 11 50, 17 50 C 23 50, 27 43, 27 29', w: 1.4, at: 0.3, dur: 0.8 },
      { d: 'M 27 32 C 34 31, 34 42, 25.5 43', w: 1.4, at: 0.9, dur: 0.4 },
      { d: '@arc(r: 14 2.6; at: 17 53; from: 8; to: 172)', w: 1.4, at: 1.1, dur: 0.5 },
      { d: 'M 12 25 C 9.5 22, 14.5 19.5, 12 15.5 C 10 12, 13.5 10.5, 12.5 7', w: 1.1, at: 1.8, dur: 3.2, steam: true },
      { d: 'M 17 25 C 14.5 22, 19.5 19, 17 14.5 C 15 11, 18.5 8.5, 17.5 5', w: 1.1, at: 2.4, dur: 3.6, steam: true },
      { d: 'M 22 25 C 19.5 22, 24.5 19.5, 22 15.5 C 20 12, 23.5 10.5, 22.5 7.5', w: 1.1, at: 3.0, dur: 3.0, steam: true },
    ],
  },
  diner: {
    id: 'diner',
    label: 'Diner',
    color: '#ffb02e',
    hot: '#fff1d2',
    glass: '#3b2b12',
    box: [44, 34, 54, 16],
    wash: 4300,
    tubes: dinerTubes(),
  },
  arrow: {
    id: 'arrow',
    label: 'Arrow',
    color: '#8dff5a',
    hot: '#f0ffe3',
    glass: '#203618',
    box: [36, 49, 70, 16],
    wash: 5800,
    tubes: [{ d: 'M 38 55 H 93 V 51.5 L 104 57 L 93 62.5 V 59 H 38 Z', w: 1.2, at: 5.6, dur: 1.1 }],
  },
};
