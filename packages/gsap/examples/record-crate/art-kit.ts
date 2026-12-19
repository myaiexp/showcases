// Record Crate: shared pieces of the sleeve generator (seeded random, palettes, typesetting)
import type { RecordInfo } from './data.ts';

export type Rng = () => number;
export const mulberry = (seed: number): Rng => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** [ground, colour A, colour B, colour C, ink] */
export type Pal = [string, string, string, string, string];
export const PALETTES: Record<string, Pal[]> = {
  Jazz: [
    ['#0f3b63', '#f2b632', '#e8e1cf', '#c8452d', '#f6f0df'],
    ['#efe3c4', '#1d4e89', '#d9482b', '#14213d', '#14213d'],
    ['#1e1b18', '#e9a23b', '#4a8c8c', '#e8dcc0', '#f1e8d0'],
  ],
  Soul: [
    ['#7b1e3a', '#f08a24', '#f6c85f', '#2d0f1d', '#fff1d0'],
    ['#2f4b3a', '#e9b44c', '#d7573b', '#16241b', '#fbf0d4'],
    ['#4b2a6b', '#ff8a5b', '#ffd166', '#1f1033', '#fff4dd'],
  ],
  Electronic: [
    ['#12062e', '#ff3d81', '#ffb23e', '#34e0e0', '#f4ecff'],
    ['#041b2d', '#2ee6a6', '#2b7bff', '#ff5dc8', '#e6fff7'],
    ['#101010', '#e8e8e8', '#ff4b2b', '#8a8a8a', '#ffffff'],
  ],
  Rock: [
    ['#d8402a', '#111111', '#f2e6c8', '#f2b632', '#111111'],
    ['#f2e6c8', '#c1272d', '#111111', '#2b59a8', '#111111'],
    ['#1b1b1b', '#e9d24a', '#e5e5e5', '#d8402a', '#f1f1f1'],
  ],
  Folk: [
    ['#efe2c0', '#c9703b', '#6b8f5e', '#365a4a', '#2c2418'],
    ['#e4d9b8', '#b8483b', '#d9a441', '#4f6b52', '#2a2118'],
    ['#d9e0cf', '#7a9a6b', '#e0a458', '#52615a', '#2b2a22'],
  ],
  Ambient: [
    ['#0c1a2b', '#4cc9c0', '#7b6cf6', '#f4a6c8', '#e8f2ff'],
    ['#161326', '#f4a261', '#e76f9a', '#6d83f2', '#f5eefc'],
    ['#0b2320', '#9be08a', '#3fb9a7', '#e8e6a4', '#eefbea'],
  ],
};

export const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const f = (n: number): string => n.toFixed(1);

/** Readable type colour for a given ground. */
export function ink(bg: string): string {
  const n = parseInt(bg.slice(1), 16);
  const l = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return l > 0.55 ? '#141210' : '#f6f0e0';
}

export function wrap(text: string, max: number): string[] {
  const out: string[] = [];
  let cur = '';
  for (const w of text.split(' ')) {
    if (cur && (cur + ' ' + w).length > max) {
      out.push(cur);
      cur = w;
    } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) out.push(cur);
  return out;
}

export const HEAVY = "'Arial Black', Impact, 'Helvetica Neue', sans-serif";
export const SERIF = "Georgia, 'Times New Roman', serif";
export const SANS = "ui-sans-serif, system-ui, 'Helvetica Neue', sans-serif";
export const MONO = "ui-monospace, 'SFMono-Regular', Menlo, monospace";

export interface TextOpts {
  x: number;
  y: number;
  size: number;
  fill: string;
  family: string;
  /** widest the block may be, in viewBox units; the size shrinks to fit */
  width: number;
  weight?: number;
  anchor?: 'start' | 'middle' | 'end';
  spacing?: number;
  lead?: number;
  italic?: boolean;
  /** average glyph width relative to the size */
  cw?: number;
  /** y is the last baseline and the block grows upward */
  up?: boolean;
}
export function type(lines: string[], o: TextOpts): string {
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.min(o.size, o.width / (longest * ((o.cw ?? 0.6) + (o.spacing ?? 0) / o.size)));
  const lead = size * (o.lead ?? 1.05);
  const y = o.up ? o.y - (lines.length - 1) * lead : o.y;
  const spans = lines.map((l, i) => `<tspan x="${o.x}" dy="${i ? f(lead) : 0}">${esc(l)}</tspan>`).join('');
  return `<text x="${o.x}" y="${f(y)}" font-family="${o.family}" font-size="${f(size)}" font-weight="${o.weight ?? 700}" ${o.italic ? 'font-style="italic" ' : ''}fill="${o.fill}" text-anchor="${o.anchor ?? 'start'}" letter-spacing="${o.spacing ?? 0}">${spans}</text>`;
}

/** One genre's painter: `v` (0 to 2) picks the layout, so records of a genre never share one. */
export type Painter = (r: RecordInfo, p: Pal, rng: Rng, id: string, v: number) => { defs?: string; body: string };
