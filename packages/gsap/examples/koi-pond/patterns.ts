// The four koi varieties: base colour, fin tint and the patches painted over the body (seg -1 is the head)
export interface Patch {
  /** Body segment 0..7 (0 nearest the head), or -1 for the head. */
  seg: number;
  x: number;
  y: number;
  rx: number;
  ry: number;
  c: string;
  rot?: number;
}

export interface Pattern {
  name: string;
  /** Length multiplier: the fish are not all the same size. */
  size: number;
  base: string;
  fin: string;
  finOpacity: number;
  patches: Patch[];
}

const RED = '#d6432d';
const INK = '#1b2129';
const PAPER = '#f3ede1';
const GOLD = '#dcab3f';
const SLATE = '#6e8dac';

// A back stripe: the same patch on several segments reads as one continuous band
const band = (segs: number[], ry: number[], c: string, k: number): Patch[] =>
  segs.map((seg) => ({ seg, x: -1, y: 0, rx: 9.5, ry: (ry[seg] ?? 6) * k, c }));
const RY = [9.5, 11, 11.2, 10.2, 8.6, 6.9, 5.3, 3.9];

export const PATTERNS: Pattern[] = [
  {
    // Kohaku: red on white
    name: 'kohaku',
    size: 1,
    base: PAPER,
    fin: '#f6f1e8',
    finOpacity: 0.62,
    patches: [
      { seg: -1, x: 2, y: 0, rx: 7.5, ry: 6.4, c: RED },
      { seg: 1, x: -1, y: 1.5, rx: 10, ry: 8, c: RED },
      { seg: 2, x: -1.5, y: -2, rx: 10, ry: 8.4, c: RED },
      { seg: 3, x: 0, y: 0.5, rx: 8.5, ry: 6.4, c: RED },
      { seg: 5, x: -1, y: 1, rx: 8, ry: 4.2, c: RED },
      { seg: 6, x: 0, y: -0.5, rx: 3.4, ry: 2.6, c: RED },
    ],
  },
  {
    // Showa: black with red and white
    name: 'showa',
    size: 1.08,
    base: INK,
    fin: '#556070',
    finOpacity: 0.6,
    patches: [
      { seg: -1, x: 4, y: 0, rx: 6, ry: 5.2, c: RED },
      { seg: 0, x: -1, y: -2, rx: 9, ry: 6.8, c: PAPER },
      { seg: 1, x: 0, y: 2, rx: 9.5, ry: 8, c: RED },
      { seg: 3, x: -1, y: -1, rx: 9.5, ry: 7, c: PAPER },
      { seg: 3, x: 2, y: 2.5, rx: 5, ry: 4, c: RED },
      { seg: 4, x: -1, y: 0, rx: 9.5, ry: 6, c: RED },
      { seg: 5, x: 0, y: -1, rx: 8, ry: 3.8, c: PAPER },
    ],
  },
  {
    // Ogon: metallic gold, one colour with a paler back
    name: 'ogon',
    size: 0.94,
    base: GOLD,
    fin: '#ecc860',
    finOpacity: 0.6,
    patches: [{ seg: -1, x: 2, y: 0, rx: 7, ry: 4.4, c: '#efcf6c' }, ...band([0, 1, 2, 3, 4, 5, 6], RY, '#efcf6c', 0.5)],
  },
  {
    // Asagi: blue-grey back, darker stripe, orange cheeks and flanks
    name: 'asagi',
    size: 0.9,
    base: SLATE,
    fin: '#a9bdd0',
    finOpacity: 0.58,
    patches: [
      { seg: -1, x: -1, y: -6, rx: 4.4, ry: 2.2, c: '#e07a3f' },
      { seg: -1, x: -1, y: 6, rx: 4.4, ry: 2.2, c: '#e07a3f' },
      ...band([0, 1, 2, 3, 4, 5, 6], RY, '#476a8d', 0.55),
      { seg: 1, x: -1, y: -8.2, rx: 7, ry: 2.2, c: '#e07a3f' },
      { seg: 1, x: -1, y: 8.2, rx: 7, ry: 2.2, c: '#e07a3f' },
      { seg: 2, x: -1, y: -8.2, rx: 7, ry: 2.2, c: '#e07a3f' },
      { seg: 2, x: -1, y: 8.2, rx: 7, ry: 2.2, c: '#e07a3f' },
    ],
  },
];
