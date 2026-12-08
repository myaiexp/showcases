// A tiny binary glTF (GLB) written in code: two coloured cubes, one spinning (sample data)

/** Which parts the file holds. */
export interface GlbOptions {
  /** Add a 3 second looping rotation clip named "spin" on the second cube. */
  animated?: boolean;
}

const CUBE_FACES: [number[], number[]][] = [
  [[1, 0, 0], [0, 1, 0]],
  [[-1, 0, 0], [0, 1, 0]],
  [[0, 1, 0], [1, 0, 0]],
  [[0, -1, 0], [1, 0, 0]],
  [[0, 0, 1], [1, 0, 0]],
  [[0, 0, -1], [1, 0, 0]],
];

/** Cube geometry in glTF's own space: Y up, right-handed, edge 1. */
function cube(): { positions: number[]; normals: number[]; indices: number[] } {
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  for (const [n, u] of CUBE_FACES) {
    const v = [n[1]! * u[2]! - n[2]! * u[1]!, n[2]! * u[0]! - n[0]! * u[2]!, n[0]! * u[1]! - n[1]! * u[0]!];
    const base = positions.length / 3;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      for (let k = 0; k < 3; k++) positions.push((n[k]! + u[k]! * a + v[k]! * b) * 0.5);
      normals.push(...n);
    }
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  return { positions, normals, indices };
}

/** Builds the GLB bytes: a JSON chunk and a BIN chunk, each padded to 4 bytes. */
export function buildGlb({ animated = false }: GlbOptions = {}): Uint8Array {
  const { positions, normals, indices } = cube();
  const times = [0, 1, 2, 3];
  // Rotation about Y at 0, 120, 240 and 360 degrees as quaternions (x, y, z, w).
  const rotations = [0, 0, 0, 1, 0, 0.866, 0, 0.5, 0, 0.866, 0, -0.5, 0, 0, 0, -1];
  const parts = [new Float32Array(positions), new Float32Array(normals), new Uint16Array(indices), new Float32Array(times), new Float32Array(rotations)];
  const pad = (n: number) => (n + 3) & ~3;
  const offsets: number[] = [];
  let total = 0;
  for (const p of parts) {
    offsets.push(total);
    total += pad(p.byteLength);
  }
  const bin = new Uint8Array(total);
  parts.forEach((p, i) => bin.set(new Uint8Array(p.buffer), offsets[i]));

  const views = parts.map((p, i) => ({ buffer: 0, byteOffset: offsets[i], byteLength: p.byteLength }));
  const accessors = [
    { bufferView: 0, componentType: 5126, count: 24, type: 'VEC3', min: [-0.5, -0.5, -0.5], max: [0.5, 0.5, 0.5] },
    { bufferView: 1, componentType: 5126, count: 24, type: 'VEC3' },
    { bufferView: 2, componentType: 5123, count: 36, type: 'SCALAR' },
    { bufferView: 3, componentType: 5126, count: 4, type: 'SCALAR', min: [0], max: [3] },
    { bufferView: 4, componentType: 5126, count: 4, type: 'VEC4' },
  ];
  const json: Record<string, unknown> = {
    asset: { version: '2.0', generator: 'showcases sample' },
    scene: 0,
    scenes: [{ nodes: [0, 1] }],
    nodes: [
      { name: 'base', mesh: 0, translation: [-1.2, 0, 0] },
      { name: 'spinner', mesh: 1, translation: [1.2, 0, 0], scale: [0.8, 0.8, 0.8] },
    ],
    meshes: [
      { name: 'blue', primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, material: 0 }] },
      { name: 'orange', primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, material: 1 }] },
    ],
    materials: [
      { name: 'blue', pbrMetallicRoughness: { baseColorFactor: [0.2, 0.45, 0.9, 1], metallicFactor: 0, roughnessFactor: 0.8 } },
      { name: 'orange', pbrMetallicRoughness: { baseColorFactor: [0.95, 0.5, 0.15, 1], metallicFactor: 0, roughnessFactor: 0.8 } },
    ],
    accessors,
    bufferViews: views,
    buffers: [{ byteLength: bin.byteLength }],
  };
  if (animated) {
    json.animations = [
      {
        name: 'spin',
        samplers: [{ input: 3, output: 4, interpolation: 'LINEAR' }],
        channels: [{ sampler: 0, target: { node: 1, path: 'rotation' } }],
      },
    ];
  }
  const jsonBytes = new TextEncoder().encode(JSON.stringify(json));
  const jsonPadded = new Uint8Array(pad(jsonBytes.length)).fill(0x20);
  jsonPadded.set(jsonBytes);

  const out = new Uint8Array(12 + 8 + jsonPadded.length + 8 + bin.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, 0x46546c67, true); // "glTF"
  view.setUint32(4, 2, true);
  view.setUint32(8, out.length, true);
  view.setUint32(12, jsonPadded.length, true);
  view.setUint32(16, 0x4e4f534a, true); // "JSON"
  out.set(jsonPadded, 20);
  const at = 20 + jsonPadded.length;
  view.setUint32(at, bin.length, true);
  view.setUint32(at + 4, 0x004e4942, true); // "BIN"
  out.set(bin, at + 8);
  return out;
}

/** The GLB as a data: URI, the form a loader descriptor takes in place of a file. */
export function glbDataUri(options?: GlbOptions): string {
  const bytes = buildGlb(options);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return `data:model/gltf-binary;base64,${btoa(bin)}`;
}
