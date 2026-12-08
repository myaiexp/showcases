// Sample 3D geometry made in code: cube, sphere, torus, terrain
import { makeCanvas } from './art-props.ts';

/** The raw arrays a melonJS Mesh takes: x,y,z triplets, u,v pairs, triangle indices. */
export interface Geometry {
  vertices: number[];
  uvs: number[];
  indices: number[];
}

/** A unit cube centred on the origin (edge 1), each face with its own four vertices (flat shading). */
export function cubeGeometry(): Geometry {
  const g: Geometry = { vertices: [], uvs: [], indices: [] };
  // [normal axis, sign] per face; corners are built from the two other axes.
  const faces: [number, number][] = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]];
  for (const [axis, sign] of faces) {
    const a = (axis + 1) % 3;
    const b = (axis + 2) % 3;
    const base = g.vertices.length / 3;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]] as const) {
      const p = [0, 0, 0];
      p[axis] = sign * 0.5;
      p[a] = u - 0.5;
      p[b] = (sign > 0 ? v : 1 - v) - 0.5;
      g.vertices.push(p[0] as number, p[1] as number, p[2] as number);
      g.uvs.push(u, v);
    }
    // Wind the negative faces the other way so every face points outward. Order is clockwise
    // as authored: a Mesh mirrors Y on the way in (rightHanded false), which flips it again.
    const quad = sign > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3];
    for (const i of quad) g.indices.push(base + i);
  }
  return g;
}

/** A UV sphere of radius 0.5 with shared vertices (smooth shading). */
export function sphereGeometry(segments = 24, rings = 16): Geometry {
  const g: Geometry = { vertices: [], uvs: [], indices: [] };
  for (let r = 0; r <= rings; r++) {
    const phi = (r / rings) * Math.PI;
    for (let s = 0; s <= segments; s++) {
      const theta = (s / segments) * Math.PI * 2;
      g.vertices.push(0.5 * Math.sin(phi) * Math.cos(theta), -0.5 * Math.cos(phi), 0.5 * Math.sin(phi) * Math.sin(theta));
      g.uvs.push(s / segments, r / rings);
    }
  }
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segments; s++) {
      const a = r * (segments + 1) + s;
      const b = a + segments + 1;
      g.indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  return g;
}

/** A torus (major radius 0.35, tube 0.15) lying in the XZ plane. */
export function torusGeometry(segments = 32, sides = 16): Geometry {
  const g: Geometry = { vertices: [], uvs: [], indices: [] };
  for (let i = 0; i <= segments; i++) {
    const u = (i / segments) * Math.PI * 2;
    for (let j = 0; j <= sides; j++) {
      const v = (j / sides) * Math.PI * 2;
      const ring = 0.35 + 0.15 * Math.cos(v);
      g.vertices.push(ring * Math.cos(u), 0.15 * Math.sin(v), ring * Math.sin(u));
      g.uvs.push(i / segments, j / sides);
    }
  }
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * (sides + 1) + j;
      const b = a + sides + 1;
      g.indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  return g;
}

/** A rolling heightmap, `n` x `n` cells over a unit square, heights in [-0.5, 0] units (Y-down: up is negative). */
export function terrainGeometry(n = 24): Geometry {
  const g: Geometry = { vertices: [], uvs: [], indices: [] };
  for (let z = 0; z <= n; z++) {
    for (let x = 0; x <= n; x++) {
      const h = Math.sin(x * 0.45) * Math.cos(z * 0.38) * 0.5 + Math.sin((x + z) * 0.2) * 0.4;
      g.vertices.push(x / n - 0.5, -0.12 * (h + 1), z / n - 0.5);
      g.uvs.push(x / n, z / n);
    }
  }
  for (let z = 0; z < n; z++) {
    for (let x = 0; x < n; x++) {
      const a = z * (n + 1) + x;
      const b = a + n + 1;
      g.indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  return g;
}

/** A checker texture painted in code, for meshes that want to show their UVs. */
export function paintChecker(size: number, a = '#f2f2f2', b = '#4a5fd6', cells = 8): HTMLCanvasElement {
  const [canvas, g] = makeCanvas(size, size);
  const c = size / cells;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      g.fillStyle = (x + y) % 2 ? a : b;
      g.fillRect(x * c, y * c, c, c);
    }
  }
  return canvas;
}

/** A flat square of edge 1 in the XZ plane (y = 0), meant for cullBackFaces: false floors. */
export function planeGeometry(): Geometry {
  return {
    vertices: [-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5],
    uvs: [0, 0, 1, 0, 1, 1, 0, 1],
    indices: [0, 2, 1, 0, 3, 2], // wound so the generated normal points up (negative y)
  };
}
