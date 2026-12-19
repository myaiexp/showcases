// Where the parts of the sign sit on the grid, in cell indices (column 0 is the grid's left edge)

export interface SignLayout {
  cols: number;
  rows: number;
  /** The panel's outer cell box (inclusive indices). */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** Whether the thin inner trim line is drawn (only on a grid big enough to spare the cells). */
  innerTrim: boolean;
  /** The cell box inside the trim where the lettering goes (inclusive). */
  cx0: number;
  cy0: number;
  cx1: number;
  cy1: number;
  /** Row of the "NOW SHOWING" line and of the times line, and the rows the title may use between them. */
  headRow: number;
  footRow: number;
  titleTop: number;
  titleRows: number;
  /** Bulbs around the border, in chase order (clockwise from the top-left). */
  ring: { x: number; y: number }[];
}

/** Rows at the bottom the page's own controls cover are passed as `reserved`. */
export function layoutSign(cols: number, rows: number, reserved = 0): SignLayout {
  const usable = Math.max(rows - reserved, 12);
  const pad = cols >= 40 ? 1 : 0;
  const x0 = pad;
  const y0 = pad;
  const x1 = cols - 1 - pad;
  const y1 = usable - 1 - pad;
  const innerTrim = x1 - x0 >= 44 && y1 - y0 >= 26;
  const inset = innerTrim ? 5 : 3;
  const cx0 = x0 + inset;
  const cx1 = x1 - inset;
  const cy0 = y0 + inset;
  const cy1 = y1 - inset;
  const headRow = cy0;
  const footRow = cy1;
  const titleTop = headRow + 3;
  const titleRows = Math.max(1, footRow - 3 - titleTop + 1);

  // The ring sits two cells inside the outer trim; bulbs every second cell along it.
  const rx0 = x0 + 2;
  const ry0 = y0 + 2;
  const rx1 = x1 - 2;
  const ry1 = y1 - 2;
  const ring: { x: number; y: number }[] = [];
  const step = 2;
  for (let x = rx0; x < rx1; x += step) ring.push({ x, y: ry0 });
  for (let y = ry0; y < ry1; y += step) ring.push({ x: rx1, y });
  for (let x = rx1; x > rx0; x -= step) ring.push({ x, y: ry1 });
  for (let y = ry1; y > ry0; y -= step) ring.push({ x: rx0, y });
  return { cols, rows, x0, y0, x1, y1, innerTrim, cx0, cy0, cx1, cy1, headRow, footRow, titleTop, titleRows, ring };
}

/** The first row and left column that centre a block of `w` x `h` cells inside the lettering box. */
export function centreIn(l: SignLayout, w: number, h: number): { x: number; y: number } {
  return { x: l.cx0 + Math.floor((l.cx1 - l.cx0 + 1 - w) / 2), y: l.titleTop + Math.max(0, Math.floor((l.titleRows - h) / 2)) };
}
