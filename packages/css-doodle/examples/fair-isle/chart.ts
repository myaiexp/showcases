// Fair Isle's pure data: chart, motifs, peerie tiles, yarns, band layout
export const CHART = 8;

/** A chart is 64 booleans, row-major; true is a stitch in the motif yarn. */
export type Chart = readonly boolean[];

export const MOTIFS = {
  star: ['...##...', '.#.##.#.', '..####..', '#.####.#', '#.####.#', '..####..', '.#.##.#.', '...##...'],
  heart: ['........', '.##..##.', '########', '########', '.######.', '..####..', '...##...', '........'],
  rose: ['...##...', '..####..', '.##..##.', '##.##.##', '##.##.##', '.##..##.', '..####..', '...##...'],
} as const;
export type MotifName = keyof typeof MOTIFS;
export const MOTIF_NAMES = Object.keys(MOTIFS) as MotifName[];

export function chartFromRows(rows: readonly string[]): Chart {
  const out: boolean[] = [];
  for (let y = 0; y < CHART; y++) for (let x = 0; x < CHART; x++) out.push(rows[y]?.[x] === '#');
  return out;
}
export const motifChart = (name: MotifName): Chart => chartFromRows(MOTIFS[name]);

export function chartRows(chart: Chart): string[] {
  const rows: string[] = [];
  for (let y = 0; y < CHART; y++) {
    let r = '';
    for (let x = 0; x < CHART; x++) r += chart[y * CHART + x] ? '#' : '.';
    rows.push(r);
  }
  return rows;
}

/** Column and row are 0-based. */
export function toggle(chart: Chart, x: number, y: number): Chart {
  if (x < 0 || y < 0 || x >= CHART || y >= CHART) return chart;
  return chart.map((v, i) => (i === y * CHART + x ? !v : v));
}
export const invert = (chart: Chart): Chart => chart.map((v) => !v);
export const clear = (): Chart => new Array<boolean>(CHART * CHART).fill(false);
/** Copies the left half onto the right, reflected. */
export function mirror(chart: Chart): Chart {
  return chart.map((v, i) => {
    const x = i % CHART;
    return x < CHART / 2 ? v : chart[i - x + (CHART - 1 - x)]!;
  });
}

/** One bit per column, column 0 the lowest bit: what the doodle code reads with `>>`. */
export function rowMask(row: string): number {
  let m = 0;
  for (let c = 0; c < row.length; c++) if (row[c] === '#') m |= 1 << c;
  return m;
}

export interface Tile {
  w: number;
  rows: readonly string[];
}
/** Peerie tiles, drawn for this piece: a zigzag chain and a row of crosses and rings. */
export const ZIG: Tile = { w: 4, rows: ['#...', '.#.#', '..#.'] };
const X5 = ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'];
const O5 = ['..#..', '.#.#.', '#...#', '.#.#.', '..#..'];
export const OXO: Tile = { w: 12, rows: X5.map((x, i) => `${x}.${O5[i]}.`) };

export interface Yarn {
  name: string;
  ground: string;
  motif: string;
}
export const YARNS: readonly Yarn[] = [
  { name: 'Fleece', ground: '#e8dcc0', motif: '#a8301d' },
  { name: 'Peat', ground: '#3a2b27', motif: '#e2b45a' },
  { name: 'Voe', ground: '#1f4060', motif: '#ece2c6' },
  { name: 'Heather', ground: '#6a496e', motif: '#c6d29a' },
];
/** Band `depth` 0 is the chart band, then the peeries, then the rib; each gets its own pair. */
export function bandYarn(depth: number, cw: number, swap: boolean): { bg: string; fg: string } {
  const y = YARNS[(((cw + depth) % YARNS.length) + YARNS.length) % YARNS.length]!;
  return swap ? { bg: y.motif, fg: y.ground } : { bg: y.ground, fg: y.motif };
}

export type BandKind = 'rib' | 'gap' | 'tile';
export interface Band {
  kind: BandKind;
  /** 1-based, inclusive rows of the swatch. */
  from: number;
  to: number;
  /** 0 for the chart band, rising outwards; a gap row takes the band outside it. */
  depth: number;
  tile?: Tile;
  chart?: boolean;
}

/** Rows the layout needs at least: rib, gap and chart on each side. */
export const MIN_ROWS = 14;
export const MAX_ROWS = 44;

/** Bands top to bottom for `rows` stitch rows: ribbing, peeries, the chart band, and back. */
export function layoutBands(rows: number): Band[] {
  const R = Math.max(MIN_ROWS, Math.min(MAX_ROWS, Math.round(rows)));
  const peeries: { tile: Tile; height: number }[] =
    R >= 34
      ? [
          { tile: OXO, height: 5 },
          { tile: ZIG, height: 3 },
        ]
      : R >= 28
        ? [{ tile: OXO, height: 5 }]
        : R >= 22
          ? [{ tile: ZIG, height: 3 }]
          : [];
  // Per side: rib, then (gap + peerie) per peerie, then a gap before the chart band. Spare rows
  // thicken the ribbing up to 4 rows, then the plain gap beside the chart band.
  const fixed = peeries.reduce((n, p) => n + 1 + p.height, 0) + 1;
  const spare = Math.floor((R - CHART - 2 * fixed) / 2);
  const rib = Math.min(spare, 4);
  const innerGap = 1 + spare - rib;
  const extra = R - CHART - 2 * fixed - 2 * spare; // 0 or 1: the bottom rib takes it
  const depthOf = (k: number): number => peeries.length - k; // peeries[0] is outermost
  const half = (ribRows: number): { b: Omit<Band, 'from' | 'to'>; h: number }[] => {
    const out: { b: Omit<Band, 'from' | 'to'>; h: number }[] = [{ b: { kind: 'rib', depth: peeries.length + 1 }, h: ribRows }];
    peeries.forEach((p, k) => {
      out.push({ b: { kind: 'gap', depth: depthOf(k) + 1 }, h: 1 });
      out.push({ b: { kind: 'tile', depth: depthOf(k), tile: p.tile }, h: p.height });
    });
    out.push({ b: { kind: 'gap', depth: 1 }, h: innerGap });
    return out;
  };
  const top = half(rib);
  const bottom = half(rib + extra).reverse();
  const seq = [...top, { b: { kind: 'tile', depth: 0, chart: true, tile: { w: CHART, rows: [] } } as Omit<Band, 'from' | 'to'>, h: CHART }, ...bottom];
  const bands: Band[] = [];
  let y = 1;
  for (const { b, h } of seq) {
    bands.push({ ...b, from: y, to: y + h - 1 });
    y += h;
  }
  return bands;
}

export interface GridSize {
  cols: number;
  rows: number;
}
/**
 * Stitch grid for a w x h box: columns a multiple of 8 (so the chart repeats whole), about
 * `perStitch` px wide, rows so each stitch is taller than it is wide. Capped at 64 x 44.
 */
export function gridSize(w: number, h: number, stitchW: number): GridSize {
  const cols = Math.max(16, Math.min(64, 8 * Math.round(w / stitchW / 8)));
  const cw = w / cols;
  let rows = Math.round(h / (cw * 1.26));
  rows = Math.max(MIN_ROWS, Math.min(MAX_ROWS, rows));
  return { cols, rows };
}

/** The stitch at 1-based (x, y) of a layout, as the doodle code decides it: true is motif yarn. */
export function stitchAt(bands: readonly Band[], chart: Chart, cols: number, x: number, y: number): boolean {
  const b = bands.find((q) => y >= q.from && y <= q.to);
  if (!b || b.kind !== 'tile' || !b.tile) return false;
  const rows = b.chart ? chartRows(chart) : b.tile.rows;
  const ry = (y - b.from) % rows.length;
  return rows[ry]![(x - 1 + tileOffset(b.tile.w, cols)) % b.tile.w] === '#';
}

/** Column shift that centres a tile of width `w` on `cols` columns. */
export function tileOffset(w: number, cols: number): number {
  return Math.floor(((w - (cols % w)) % w) / 2);
}
