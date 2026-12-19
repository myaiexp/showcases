// Music Box: the scene's geometry for a given size, and the sheet's cell hit-test (no Tone, no canvas)
import { STEPS, STEPS_PER_BAR, TINES } from './pins.ts';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Where on the cylinder's visible face the comb plucks, as an angle from face-on (down is positive). */
export const PLUCK_A = (58 * Math.PI) / 180;
/** Angle between two neighbouring steps around the drum. */
export const STEP_A = (2 * Math.PI) / STEPS;

export interface Layout {
  w: number;
  h: number;
  /** Cylinder above, crank below: for narrow or squarish boxes. */
  stacked: boolean;
  /** One bar at a time on the unrolled sheet (narrow boxes). */
  paged: boolean;
  frame: number;
  bed: Rect;
  work: Rect;
  panel: Rect;
  /** The cylinder body between its end caps. */
  body: Rect;
  capW: number;
  R: number;
  cy: number;
  yPluck: number;
  pitch: number;
  hub: { x: number; y: number };
  crankR: number;
  /** The unrolled sheet's grid area (labels sit to its left, inside `sheet`). */
  sheet: Rect;
  grid: Rect;
}

export function layoutFor(w: number, h: number): Layout {
  const frame = Math.max(8, Math.min(22, Math.min(w, h) * 0.04));
  const bed: Rect = { x: frame, y: frame, w: w - 2 * frame, h: h - 2 * frame };
  const stacked = w / h < 1.25 || w < 520;
  let work: Rect;
  let panel: Rect;
  if (stacked) {
    const wh = Math.round(bed.h * 0.66);
    work = { x: bed.x, y: bed.y, w: bed.w, h: wh };
    panel = { x: bed.x, y: bed.y + wh, w: bed.w, h: bed.h - wh };
  } else {
    const pw = Math.round(Math.max(120, Math.min(210, bed.w * 0.2)));
    work = { x: bed.x, y: bed.y, w: bed.w - pw, h: bed.h };
    panel = { x: bed.x + work.w, y: bed.y, w: pw, h: bed.h };
  }
  const pad = Math.max(8, Math.min(18, work.w * 0.03));
  const capW = Math.max(7, Math.min(16, work.w * 0.028));
  const innerH = work.h - 2 * pad;
  const R = Math.min(innerH * 0.3, (work.w - 2 * pad - 2 * capW) * 0.2);
  const bodyTop = work.y + pad + innerH * 0.03;
  const body: Rect = { x: work.x + pad + capW, y: bodyTop, w: work.w - 2 * (pad + capW), h: 2 * R };
  const cy = bodyTop + R;
  const yPluck = cy + R * Math.sin(PLUCK_A);
  const crankR = Math.max(20, Math.min(panel.w, panel.h) * 0.26);
  const hub = { x: panel.x + panel.w / 2, y: panel.y + panel.h * (stacked ? 0.5 : 0.52) };
  const paged = stacked;
  const label = Math.max(20, Math.min(30, work.w * 0.045));
  const sheet: Rect = { x: work.x + pad * 0.5, y: work.y + pad * 0.5, w: work.w - pad, h: work.h - pad };
  const grid: Rect = { x: sheet.x + label, y: sheet.y + 8, w: sheet.w - label - 8, h: sheet.h - 16 };
  return { w, h, stacked, paged, frame, bed, work, panel, body, capW, R, cy, yPluck, pitch: body.w / TINES, hub, crankR, sheet, grid };
}

/** x of tine i's column on the cylinder. */
export const colX = (L: Layout, i: number): number => L.body.x + L.pitch * (i + 0.5);

/** Where the comb plate's top edge lies under tine i: low tines are long, high tines short. */
export function baseY(L: Layout, i: number): number {
  const bottom = L.work.y + L.work.h - Math.max(10, L.work.h * 0.1);
  return bottom - (bottom - L.yPluck) * 0.45 * (i / (TINES - 1));
}

export const toothW = (L: Layout, i: number): number => L.pitch * (0.64 - 0.28 * (i / (TINES - 1)));

/** The angle on the cylinder's face of `step`, given the drum's position in steps: 0 is face-on. */
export function pinAngle(step: number, stepPos: number): number {
  let a = PLUCK_A + (stepPos - step) * STEP_A;
  a = ((((a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
  return a;
}

/** Steps shown on the sheet: all 32, or the 16 of one bar when paged. */
export const sheetSteps = (L: Layout): number => (L.paged ? STEPS_PER_BAR : STEPS);

export const cellW = (L: Layout): number => L.grid.w / sheetSteps(L);
export const cellH = (L: Layout): number => L.grid.h / TINES;

/** The sheet cell under a point, or null outside the grid. Row 0 (the top) is the highest tine. */
export function cellAt(L: Layout, px: number, py: number, page: number): { step: number; tine: number } | null {
  const { grid } = L;
  if (px < grid.x || py < grid.y || px >= grid.x + grid.w || py >= grid.y + grid.h) return null;
  const col = Math.floor((px - grid.x) / cellW(L));
  const row = Math.floor((py - grid.y) / cellH(L));
  return { step: col + (L.paged ? page * STEPS_PER_BAR : 0), tine: TINES - 1 - row };
}
