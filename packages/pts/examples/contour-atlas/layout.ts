// Where things sit on the sheet: map rectangle, title and legend bands, control zone, for card, phone and desktop
import { gridFor, type GridSpec } from './heightfield.ts';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Sheet {
  /** The neatline: the mapped area, a whole number of cells from the grid's origin. */
  map: Rect;
  /** Band above the map (title). */
  top: Rect;
  /** Band below the map (legend), height 0 in a card. */
  legend: Rect;
  /** Overlay controls' zone in the full view, empty otherwise. */
  controls: Rect;
  grid: GridSpec;
  /** Px of node (0, 0): the grid is centred on the map. */
  ox: number;
  oy: number;
  compact: boolean;
}

/** Cells the grid may use: about 6000 in the full view, 1300 in a card, never finer than ~10 px a cell. */
export function cellBudget(mapW: number, mapH: number, preview: boolean): number {
  return Math.max(120, Math.min(preview ? 1300 : 6000, Math.floor((mapW * mapH) / 100)));
}

export function layoutSheet(w: number, h: number, preview: boolean): Sheet {
  // Wide enough for the title and one row of controls side by side; below that the controls take two rows under the legend.
  const compact = w < 820;
  const m = preview ? 8 : compact ? 10 : 18;
  const topH = preview ? 24 : compact ? 34 : 54;
  const legendH = preview ? 0 : 34;
  // wide: the controls sit in the top band, beside the title; narrow: two rows under the legend
  const ctlH = preview || !compact ? 0 : 92;
  const x = m;
  const y = m + topH;
  const mw = Math.max(40, w - m * 2);
  const mh = Math.max(40, h - y - m - legendH - ctlH);
  const grid = gridFor(mw, mh, cellBudget(mw, mh, preview));
  const gw = (grid.cols - 1) * grid.cell;
  const gh = (grid.rows - 1) * grid.cell;
  return {
    map: { x, y, w: mw, h: mh },
    top: { x, y: m, w: mw, h: topH },
    legend: { x, y: y + mh, w: mw, h: legendH },
    controls: preview ? { x: 0, y: 0, w: 0, h: 0 } : compact ? { x: m, y: h - ctlH, w: mw, h: ctlH - 4 } : { x: x + mw - 580, y: m, w: 580, h: 44 },
    grid,
    ox: x + (mw - gw) / 2,
    oy: y + (mh - gh) / 2,
    compact,
  };
}
