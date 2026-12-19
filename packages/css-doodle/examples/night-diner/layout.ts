// Night diner: where the sign, wall and pavement sit for a stage size, and the power state
import { BOARD, GRPS, GROUP_DEFS, type Grp } from './glyphs.ts';

export interface Layout {
  w: number;
  h: number;
  /** Pavement height; the wall is `h - pave` tall. */
  pave: number;
  /** y of the kerb, where the wall ends. */
  horizon: number;
  /** Board scale and top-left corner in stage px. */
  k: number;
  sx: number;
  sy: number;
  /** Brick grid: columns (one spare for the stagger), rows, cell sizes in px. */
  cols: number;
  rows: number;
  bw: number;
  bh: number;
  /** Each group's glow: centre and radius in px. */
  glow: Record<Grp, { x: number; y: number; r: number }>;
}

export function layoutFor(w: number, h: number, preview: boolean): Layout {
  w = Math.max(200, Math.round(w));
  h = Math.max(200, Math.round(h));
  const pave = Math.round(h * (preview ? 0.2 : w < 520 ? 0.33 : 0.27));
  const horizon = h - pave;
  const k = Math.min((w * 0.9) / BOARD.w, (horizon * 0.8) / BOARD.h);
  const sx = Math.round((w - BOARD.w * k) / 2);
  const sy = Math.round((horizon - BOARD.h * k) * (0.8));
  // One column more than shows: even rows shift half a brick left, so both ends stay covered.
  const target = preview ? 44 : w < 520 ? 52 : 60;
  const cols = Math.max(4, Math.round(w / target)) + 1;
  const bw = w / (cols - 1);
  const bh = Math.max(14, bw * 0.4);
  const rows = Math.ceil(horizon / bh) + 1;
  const glow = {} as Layout['glow'];
  for (const g of GRPS) {
    const [bx, by, bwid, bhei] = GROUP_DEFS[g].box;
    glow[g] = {
      x: Math.round(sx + (bx + bwid / 2) * k),
      y: Math.round(sy + (by + bhei / 2) * k),
      r: Math.round(Math.max(bwid, bhei) * k * (g === 'script' ? 0.8 : 0.95)),
    };
  }
  return { w, h, pave, horizon, k, sx, sy, cols, rows, bw, bh, glow };
}

export type Lit = Record<Grp, boolean>;
export const allLit = (on: boolean): Lit => ({ script: on, cup: on, diner: on, arrow: on });
export const anyLit = (lit: Lit): boolean => GRPS.some((g) => lit[g]);

/** The power switch: anything lit goes dark, otherwise the whole sign starts up. */
export function powerNext(lit: Lit): { lit: Lit; boot: boolean } {
  return anyLit(lit) ? { lit: allLit(false), boot: false } : { lit: allLit(true), boot: true };
}

/** The ignition stutter of a tube switched on: on/off flips with the delay before each, in ms. */
export const STUTTER: [boolean, number][] = [
  [true, 0],
  [false, 70],
  [true, 60],
  [false, 110],
  [true, 50],
];
