// Board metrics from the mount element's size: columns, row count, cell size
import { DEST_W, REM_W } from './data.ts';

export interface Layout {
  W: number;
  H: number;
  /** Phone and card width: the flight and gate columns are dropped. */
  compact: boolean;
  rows: number;
  rowH: number;
  /** Width and height of one flap, and its font size. */
  cw: number;
  ch: number;
  fs: number;
  /** Height of the header clock's flaps. */
  clk: number;
  /** Gap between columns. */
  gap: number;
  pad: number;
  headH: number;
  footH: number;
  stripH: number;
  /** Width of the board's content. */
  boardW: number;
}

export const NO_W = 6;
export const GATE_W = 3;
export const TIME_W = 4;

export function measure(W: number, H: number, preview: boolean): Layout {
  const compact = W < 640;
  const pad = W < 520 ? 12 : 24;
  // Cell units across a row: columns plus the colon and the gaps between columns
  const chars = TIME_W + 0.55 + DEST_W + REM_W + (compact ? 0 : NO_W + GATE_W);
  const gaps = compact ? 2 : 4;
  const gapUnit = compact ? 0.7 : 0.9;
  const pitch = Math.min((W - 2 * pad) / (chars + gaps * gapUnit), 36);
  const cw = Math.max(8, Math.floor(pitch - 2));
  // The clock takes the rows' flap width and a height that gives it room in the header
  const clk = Math.max(24, Math.min(44, Math.floor(pitch * 1.8)));
  const headH = clk + 20 + 22;
  const footH = preview ? 0 : 52;
  // The strip overlays the board when open, so the rows use all the height there is
  const stripH = preview ? 0 : H >= 520 ? 176 : 132;
  const area = H - headH - footH - 10;
  const rows = Math.max(4, Math.min(12, Math.round(area / 46)));
  const rowH = Math.floor(area / rows);
  const ch = Math.floor(Math.min(rowH - 8, pitch * 2));
  const fs = Math.floor(Math.min(ch * 0.7, cw / 0.62));
  return {
    W,
    H,
    compact,
    rows,
    rowH,
    cw,
    ch,
    fs,
    clk,
    gap: Math.round(pitch * gapUnit),
    pad,
    headH,
    footH,
    stripH,
    boardW: Math.ceil(pitch * (chars + gaps * gapUnit)),
  };
}

/** Same rows and cells: a resize that keeps this only needs a reflow, not a rebuild. */
export const sameStructure = (a: Layout | null, b: Layout): boolean =>
  !!a && a.compact === b.compact && a.rows === b.rows && a.cw === b.cw && a.ch === b.ch && a.fs === b.fs && a.clk === b.clk;
