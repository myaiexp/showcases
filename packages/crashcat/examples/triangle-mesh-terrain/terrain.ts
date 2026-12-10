// A generated heightfield grid as flat positions and triangle indices
export interface Grid {
  positions: number[];
  indices: number[];
}

/** Builds an n x n cell grid of `size` metres, y = height(x, z). */
export function heightGrid(n: number, size: number, height: (x: number, z: number) => number): Grid {
  const positions: number[] = [];
  const indices: number[] = [];
  for (let j = 0; j <= n; j++) {
    for (let i = 0; i <= n; i++) {
      const x = (i / n - 0.5) * size;
      const z = (j / n - 0.5) * size;
      positions.push(x, height(x, z), z);
    }
  }
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i;
      const b = a + 1;
      const c = a + n + 1;
      const d = c + 1;
      indices.push(a, c, b, b, c, d); // counter-clockwise seen from above
    }
  }
  return { positions, indices };
}
