// The quick start's level as flat arrays: a floor and a wall, counter-clockwise
//
// navcat wants positions [x, y, z, ...] and triangle indices, wound counter-clockwise seen
// from the side that faces out (OpenGL conventions, as the README says).

/** A 10×10 floor at y = 0 plus a 6×1.5×1 wall across the middle. */
export function levelTriangles(): { positions: Float32Array; indices: Uint32Array } {
  const positions: number[] = [-5, 0, -5, 5, 0, -5, 5, 0, 5, -5, 0, 5];
  const indices: number[] = [0, 2, 1, 0, 3, 2];

  // the wall: 8 corners, then 5 faces (top and four sides) of two triangles each
  const [x0, x1, y0, y1, z0, z1] = [-3, 3, 0, 1.5, -0.5, 0.5];
  const base = positions.length / 3;
  positions.push(x0, y0, z0, x1, y0, z0, x1, y0, z1, x0, y0, z1);
  positions.push(x0, y1, z0, x1, y1, z0, x1, y1, z1, x0, y1, z1);
  const faces = [
    [4, 6, 5, 4, 7, 6], // top
    [0, 1, 5, 0, 5, 4], // -z side
    [2, 3, 7, 2, 7, 6], // +z side
    [3, 0, 4, 3, 4, 7], // -x side
    [1, 2, 6, 1, 6, 5], // +x side
  ];
  for (const face of faces) indices.push(...face.map((i) => base + i));

  return { positions: new Float32Array(positions), indices: new Uint32Array(indices) };
}
