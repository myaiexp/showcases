// Raw mesh data for the city: a unit box with flat faces, and a ground quad

/**
 * A unit box, -0.5..0.5 on every axis, four vertices per face so each face keeps
 * its own normal (the engine generates normals: shared vertices would smooth them).
 */
export function unitBox(): { vertices: number[]; uvs: number[]; indices: number[] } {
  const faces: number[][][] = [
    [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], // +z
    [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]], // -z
    [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], // +x
    [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], // -x
    [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], // +y
    [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], // -y
  ];
  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  faces.forEach((quad, f) => {
    for (const [x, y, z] of quad) vertices.push(x! / 2, y! / 2, z! / 2);
    uvs.push(0, 1, 1, 1, 1, 0, 0, 0);
    const o = f * 4;
    indices.push(o, o + 1, o + 2, o, o + 2, o + 3);
  });
  return { vertices, uvs, indices };
}

/** A flat square of side `size` on the y = 0 plane, its texture repeated `tiles` times. */
export function groundQuad(size: number, tiles: number): { vertices: number[]; uvs: number[]; indices: number[] } {
  const h = size / 2;
  return {
    vertices: [-h, 0, -h, h, 0, -h, h, 0, h, -h, 0, h],
    uvs: [0, 0, tiles, 0, tiles, tiles, 0, tiles],
    indices: [0, 1, 2, 0, 2, 3],
  };
}
