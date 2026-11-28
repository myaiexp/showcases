// glTF models made in code: airplane, wind turbine, tower, sphere and crate
import { glbUrl, type Part } from './glb.ts';

/**
 * The gallery's stand-ins for model files, as data: URLs (./glb.ts). Units are metres; glTF
 * is Y-up, and the vehicles face +X, which is the direction Cesium's VelocityOrientationProperty
 * and `Transforms.headingPitchRollQuaternion` point a model's nose. Node and animation names
 * are listed per model so examples can reach them (`model.getNode('rotor')`).
 */
type Mesh = Pick<Part, 'positions' | 'normals' | 'indices' | 'uvs'>;

/** An axis-aligned box centred on (cx, cy, cz), with per-face normals and UVs. */
export function box(sx: number, sy: number, sz: number, cx = 0, cy = 0, cz = 0): Mesh {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const faces: [number[], number[], number[]][] = [
    [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
    [[-1, 0, 0], [0, 1, 0], [0, 0, -1]],
    [[0, 1, 0], [0, 0, 1], [1, 0, 0]],
    [[0, -1, 0], [0, 0, -1], [1, 0, 0]],
    [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
    [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
  ];
  const half = [sx / 2, sy / 2, sz / 2];
  for (const [n, u, v] of faces) {
    const base = positions.length / 3;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      for (let k = 0; k < 3; k++) positions.push([cx, cy, cz][k]! + (n[k]! + a * u[k]! + b * v[k]!) * half[k]!);
      normals.push(...n);
      uvs.push((a + 1) / 2, (b + 1) / 2);
    }
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  return { positions, normals, uvs, indices };
}

/** A UV sphere of `radius` around the origin; `segments` around, `segments / 2` from pole to pole. */
export function sphereMesh(radius: number, segments = 32, cx = 0, cy = 0, cz = 0): Mesh {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const rings = Math.max(2, Math.floor(segments / 2));
  for (let r = 0; r <= rings; r++) {
    const phi = (Math.PI * r) / rings;
    for (let s = 0; s <= segments; s++) {
      const theta = (2 * Math.PI * s) / segments;
      const n = [Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)];
      positions.push(cx + n[0]! * radius, cy + n[1]! * radius, cz + n[2]! * radius);
      normals.push(...n);
      uvs.push(s / segments, r / rings);
    }
  }
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segments; s++) {
      const a = r * (segments + 1) + s;
      const b = a + segments + 1;
      indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  return { positions, normals, uvs, indices };
}

/** A cylinder along Y from y0 to y1, capped, around (cx, cz). */
export function cylinder(radius: number, y0: number, y1: number, segments = 24, cx = 0, cz = 0): Mesh {
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  for (let s = 0; s <= segments; s++) {
    const t = (2 * Math.PI * s) / segments;
    const x = Math.cos(t);
    const z = Math.sin(t);
    positions.push(cx + x * radius, y0, cz + z * radius, cx + x * radius, y1, cz + z * radius);
    normals.push(x, 0, z, x, 0, z);
  }
  for (let s = 0; s < segments; s++) {
    const a = s * 2;
    indices.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
  }
  for (const [y, ny] of [[y0, -1], [y1, 1]] as const) {
    const centre = positions.length / 3;
    positions.push(cx, y, cz);
    normals.push(0, ny, 0);
    for (let s = 0; s <= segments; s++) {
      const t = (2 * Math.PI * s) / segments;
      positions.push(cx + Math.cos(t) * radius, y, cz + Math.sin(t) * radius);
      normals.push(0, ny, 0);
    }
    for (let s = 0; s < segments; s++) {
      const a = centre + 1 + s;
      indices.push(...(ny > 0 ? [centre, a + 1, a] : [centre, a, a + 1]));
    }
  }
  return { positions, normals, indices };
}

/** Merges meshes into one (for parts made of several boxes). */
export function merge(...meshes: Mesh[]): Mesh {
  const out: Required<Mesh> = { positions: [], normals: [], uvs: [], indices: [] };
  for (const m of meshes) {
    const base = out.positions.length / 3;
    out.positions.push(...m.positions);
    out.normals.push(...m.normals);
    out.uvs.push(...(m.uvs ?? new Array<number>((m.positions.length / 3) * 2).fill(0)));
    out.indices.push(...m.indices.map((i) => i + base));
  }
  return out;
}

const memo = new Map<string, string>();
const once = (key: string, make: () => string): string => memo.get(key) ?? (memo.set(key, make()), memo.get(key)!);

/** A 30 m airliner facing +X. Nodes: `fuselage`, `wings`, `tail`, `engines`. */
export function airplane(): string {
  return once('airplane', () =>
    glbUrl([
      { name: 'fuselage', ...merge(box(30, 3.6, 3.6), box(4, 2.6, 2.6, 16.5, 0.2, 0)), color: [0.92, 0.93, 0.95, 1], metallic: 0.3, roughness: 0.4 },
      { name: 'wings', ...merge(box(6, 0.5, 30, 1, -0.6, 0), box(3, 0.4, 10, -13, 0.4, 0)), color: [0.75, 0.78, 0.82, 1], metallic: 0.4, roughness: 0.4 },
      { name: 'tail', ...box(4, 6, 0.5, -13, 3.5, 0), color: [0.85, 0.2, 0.2, 1], roughness: 0.5 },
      { name: 'engines', ...merge(box(4, 1.8, 1.8, 2.5, -1.6, 6), box(4, 1.8, 1.8, 2.5, -1.6, -6)), color: [0.3, 0.32, 0.36, 1], metallic: 0.6, roughness: 0.3 },
    ]),
  );
}

/** A 90 m wind turbine. Nodes: `tower`, `nacelle`, `rotor` (animation `rotor-spin`, 4 s a turn about X). */
export function windTurbine(): string {
  const blade = (angle: number): Mesh => {
    const b = box(0.6, 38, 2.2, 0, 19, 0);
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    // Rotate the blade about X: (y, z) → (y·c − z·s, y·s + z·c).
    const positions = b.positions.slice();
    const normals = b.normals.slice();
    for (let i = 0; i < positions.length; i += 3) {
      const [y, z] = [positions[i + 1]!, positions[i + 2]!];
      positions[i + 1] = y * c - z * s;
      positions[i + 2] = y * s + z * c;
      const [ny, nz] = [normals[i + 1]!, normals[i + 2]!];
      normals[i + 1] = ny * c - nz * s;
      normals[i + 2] = ny * s + nz * c;
    }
    return { ...b, positions, normals };
  };
  return once('windTurbine', () =>
    glbUrl([
      { name: 'tower', ...cylinder(2.2, 0, 88), color: [0.9, 0.9, 0.9, 1], roughness: 0.6 },
      { name: 'nacelle', ...box(10, 4, 4, -2, 90, 0), color: [0.85, 0.86, 0.88, 1], roughness: 0.5 },
      {
        name: 'rotor',
        ...merge(blade(0), blade((2 * Math.PI) / 3), blade((4 * Math.PI) / 3), sphereMesh(2, 12)),
        color: [0.95, 0.95, 0.95, 1],
        roughness: 0.4,
        translation: [3.5, 90, 0],
        spin: { axis: [1, 0, 0], seconds: 4 },
      },
    ]),
  );
}

/** A `height` m tower block on a 20 m square footprint. Nodes: `walls`, `roof`. */
export function tower(height = 60): string {
  return once(`tower:${height}`, () =>
    glbUrl([
      { name: 'walls', ...box(20, height, 20, 0, height / 2, 0), color: [0.55, 0.62, 0.72, 1], metallic: 0.2, roughness: 0.35 },
      { name: 'roof', ...box(14, 4, 14, 0, height + 2, 0), color: [0.3, 0.33, 0.38, 1], roughness: 0.8 },
    ]),
  );
}

/** A 10 m sphere with UVs, a plain surface for custom shaders. Node: `sphere`. */
export function sphere(): string {
  return once('sphere', () => glbUrl([{ name: 'sphere', ...sphereMesh(5, 48, 0, 5, 0), color: [0.8, 0.8, 0.8, 1], roughness: 0.5 }]));
}

/** A 4 m crate with UVs on every face. Node: `crate`. */
export function crate(): string {
  return once('crate', () => glbUrl([{ name: 'crate', ...box(4, 4, 4, 0, 2, 0), color: [0.78, 0.6, 0.38, 1], roughness: 0.9 }]));
}
