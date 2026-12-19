// Turns a Field into drawable contour strokes: fixed-interval isolines, smoothed with Curve.catmullRom, index lines labelled and gapped
import { Curve, Pt } from 'pts';
import { METRES, type Field } from './heightfield.ts';
import { cutGaps, placeLabels, arcLengths } from './labels.ts';
import { isolines, workspaceFor, type Polyline, type Workspace } from './marching.ts';

export type Kind = 'minor' | 'index' | 'coast' | 'bathy' | 'bathyIndex';

export interface Stroke {
  kind: Kind;
  pts: Pt[];
}

export interface ContourLabel {
  text: string;
  kind: Kind;
  x: number;
  y: number;
  angle: number;
  width: number;
}

export interface ContourSet {
  strokes: Stroke[];
  labels: ContourLabel[];
  /** How many levels had any line. */
  levels: number;
}

export interface ContourOptions {
  /** Metres between contours. */
  interval: number;
  /** Every n-th contour is an index contour (default 5). */
  every?: number;
  /** Curve.catmullRom steps per segment; 1 draws the raw marching-squares line (a draft while dragging). */
  steps: number;
  /** Where node (0, 0) lies in px. */
  ox: number;
  oy: number;
  /** Width in px of a label's text; the label gap is cut to it. */
  textWidth: (text: string) => number;
  maxLabels: number;
  /** Hard cap on levels, whatever the field's range. */
  maxLevels?: number;
}

const MINUS = '\u2212';

/** Joins `from..to` segments of a catmullRom output (each steps+1 points, sharing end points) into one run. */
function runOf(curve: Pt[], size: number, from: number, to: number): Pt[] {
  const out: Pt[] = [];
  for (let s = from; s <= to; s++) {
    for (let k = s === from ? 0 : 1; k < size; k++) out.push(curve[s * size + k]!);
  }
  return out;
}

/** A polyline in px, smoothed. A closed ring comes back with its first point repeated at the end. */
export function smooth(line: Polyline, o: Pick<ContourOptions, 'steps' | 'ox' | 'oy'> & { cell: number }): Pt[] {
  const raw: Pt[] = [];
  for (let i = 0; i < line.xy.length; i += 2) raw.push(new Pt(o.ox + line.xy[i]! * o.cell, o.oy + line.xy[i + 1]! * o.cell));
  if (o.steps <= 1 || raw.length < 3) return line.closed ? [...raw, raw[0]!] : raw;
  const size = o.steps + 1;
  if (!line.closed) return runOf([...Curve.catmullRom(raw, o.steps)], size, 0, raw.length - 2);
  // Wrap two points round each end so the spline is exact through the seam, then keep the true loop.
  const n = raw.length;
  const padded = [raw[n - 1]!, ...raw, raw[0]!, raw[1]!];
  return runOf([...Curve.catmullRom(padded, o.steps)], size, 1, n);
}

export function kindOf(k: number, every: number): Kind {
  if (k === 0) return 'coast';
  if (k > 0) return k % every === 0 ? 'index' : 'minor';
  return k % every === 0 ? 'bathyIndex' : 'bathy';
}

export function buildContours(f: Field, sea: number, o: ContourOptions, ws: Workspace = workspaceFor(f)): ContourSet {
  const every = o.every ?? 5;
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i < f.data.length; i++) {
    const v = f.data[i]!;
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  const set: ContourSet = { strokes: [], labels: [], levels: 0 };
  const kLo = Math.ceil(((lo - sea) * METRES) / o.interval);
  const kHi = Math.floor(((hi - sea) * METRES) / o.interval);
  const stride = Math.max(1, Math.ceil((kHi - kLo + 1) / (o.maxLevels ?? 60)));
  const cell = f.cell;

  for (let k = kLo; k <= kHi; k += stride) {
    const lines = isolines(f, sea + (k * o.interval) / METRES, ws);
    if (!lines.length) continue;
    set.levels++;
    const kind = kindOf(k, every);
    const labelled = kind === 'index' || kind === 'bathyIndex';
    const text = `${k < 0 ? MINUS : ''}${Math.abs(k * o.interval)}`;
    const width = labelled ? o.textWidth(text) : 0;
    for (const line of lines) {
      const pts = smooth(line, { ...o, cell });
      if (pts.length < 2) continue;
      if (!labelled || set.labels.length >= o.maxLabels) {
        set.strokes.push({ kind, pts });
        continue;
      }
      // a ring with its repeated closing point removed is what the label code expects
      const body = line.closed ? pts.slice(0, -1) : pts;
      const length = arcLengths(body, line.closed)[body.length - (line.closed ? 0 : 1)] ?? 0;
      const placed = placeLabels(body, line.closed, width, length > width * 16 ? 2 : 1);
      for (const p of placed) set.labels.push({ text, kind, x: p.x, y: p.y, angle: p.angle, width });
      for (const piece of cutGaps(body, line.closed, placed)) set.strokes.push({ kind, pts: piece });
    }
  }
  return set;
}
