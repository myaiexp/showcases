// A side-scrolling level as a 2D array of tile indexes, plus where its coins go
//
// Tile 0 is grass, 1 is dirt under it, 2 is a brick ledge, -1 is empty. Columns rise and fall in
// steps a runner can jump, with gaps and floating ledges between them.

export const TILE = 32;
export const ROWS = 19;

export interface Level {
  data: number[][];
  coins: { x: number; y: number }[];
}

export function buildLevel(cols: number, seed = 3): Level {
  let s = seed;
  const rand = (): number => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const data = Array.from({ length: ROWS }, () => new Array<number>(cols).fill(-1));
  const coins: { x: number; y: number }[] = [];

  let ground = 15;
  for (let c = 0; c < cols; ) {
    const run = 4 + Math.floor(rand() * 6);
    const safe = c < 8 || c > cols - 10;
    // A gap of 2–3 columns now and then, never at the start or the end.
    if (!safe && rand() < 0.3) {
      c += 2 + Math.floor(rand() * 2);
      continue;
    }
    if (!safe) ground = Math.min(16, Math.max(10, ground + Math.round((rand() - 0.5) * 4)));
    for (let i = 0; i < run && c < cols; i++, c++) {
      data[ground]![c] = 0;
      for (let r = ground + 1; r < ROWS; r++) data[r]![c] = 1;
      if (i % 2 === 1) coins.push({ x: c * TILE + TILE / 2, y: (ground - 1) * TILE + TILE / 2 });
    }
    // A brick ledge above some runs, with coins along it.
    if (!safe && rand() < 0.45) {
      const y = ground - 4;
      const x0 = c - run + 1;
      for (let i = 0; i < 3; i++) {
        if (x0 + i < cols) {
          data[y]![x0 + i] = 2;
          coins.push({ x: (x0 + i) * TILE + TILE / 2, y: (y - 1) * TILE + TILE / 2 });
        }
      }
    }
  }
  return { data, coins };
}
