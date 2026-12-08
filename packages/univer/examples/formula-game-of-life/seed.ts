// Seeds for the Life board and an A1-notation helper for building formulas
/** Zero-based row and column to A1 notation: (0, 0) → 'A1', (4, 27) → 'AB5'. */
export function a1(row: number, col: number): string {
  let name = '';
  for (let c = col + 1; c > 0; c = Math.floor((c - 1) / 26)) {
    name = String.fromCharCode(65 + ((c - 1) % 26)) + name;
  }
  return `${name}${row + 1}`;
}

/** A field of random cells, alive with probability `p`. */
export function seedRandom(h: number, w: number, p: number): number[][] {
  return Array.from({ length: h }, () => Array.from({ length: w }, () => (Math.random() < p ? 1 : 0)));
}

/** Three gliders and a blinker on an empty field: they keep the card moving for a long time. */
export function seedGlider(h: number, w: number): number[][] {
  const grid = Array.from({ length: h }, () => Array<number>(w).fill(0));
  const put = (cells: [number, number][], dr: number, dc: number): void => {
    for (const [r, c] of cells) if (grid[r + dr] && c + dc < w) grid[r + dr]![c + dc] = 1;
  };
  const glider: [number, number][] = [[0, 1], [1, 2], [2, 0], [2, 1], [2, 2]];
  put(glider, 1, 1);
  put(glider, 6, 9);
  put(glider, 2, 15);
  put([[0, 0], [0, 1], [0, 2]], 12, 4);
  return grid;
}
