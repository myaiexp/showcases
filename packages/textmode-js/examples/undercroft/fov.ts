// Field of view by recursive shadowcasting over eight octants
const OCTANTS: readonly (readonly [number, number, number, number])[] = [
  [1, 0, 0, 1], [0, 1, 1, 0], [0, -1, 1, 0], [-1, 0, 0, 1],
  [-1, 0, 0, -1], [0, -1, -1, 0], [0, 1, -1, 0], [1, 0, 0, -1],
];

/**
 * Calls `mark(x, y)` for every cell visible from (ox, oy) within `radius`. Cells that block light
 * (`blocks`) are marked themselves, so walls light up, but nothing behind them is.
 */
export function shadowcast(
  ox: number,
  oy: number,
  radius: number,
  blocks: (x: number, y: number) => boolean,
  mark: (x: number, y: number) => void,
): void {
  mark(ox, oy);
  const r2 = radius * radius;
  const cast = (row: number, start: number, end: number, xx: number, xy: number, yx: number, yy: number): void => {
    if (start < end) return;
    let from = start;
    for (let j = row; j <= radius; j++) {
      let dx = -j - 1;
      const dy = -j;
      let blocked = false;
      let next = 0;
      while (dx <= 0) {
        dx++;
        const x = ox + dx * xx + dy * xy;
        const y = oy + dx * yx + dy * yy;
        const left = (dx - 0.5) / (dy + 0.5);
        const right = (dx + 0.5) / (dy - 0.5);
        if (from < right) continue;
        if (end > left) break;
        if (dx * dx + dy * dy <= r2) mark(x, y);
        if (blocked) {
          if (blocks(x, y)) {
            next = right;
            continue;
          }
          blocked = false;
          from = next;
        } else if (blocks(x, y) && j < radius) {
          blocked = true;
          cast(j + 1, from, left, xx, xy, yx, yy);
          next = right;
        }
      }
      if (blocked) break;
    }
  };
  for (const [xx, xy, yx, yy] of OCTANTS) cast(1, 1, 0, xx, xy, yx, yy);
}
