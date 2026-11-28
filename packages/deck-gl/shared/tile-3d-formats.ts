// 3D Tiles building blocks: ENU frames, b3dm and pnts containers, a small glb writer

const A = 6378137;
const E2 = 0.00669437999014;

/** Earth-fixed (ECEF) position of a longitude, latitude (degrees) and height. */
function ecef(lng: number, lat: number, h: number): [number, number, number] {
  const [l, p] = [(lng * Math.PI) / 180, (lat * Math.PI) / 180];
  const n = A / Math.sqrt(1 - E2 * Math.sin(p) ** 2);
  return [(n + h) * Math.cos(p) * Math.cos(l), (n + h) * Math.cos(p) * Math.sin(l), (n * (1 - E2) + h) * Math.sin(p)];
}

/** The 3D Tiles `transform` (column-major) that maps east-north-up metres at a place to ECEF. */
export function enuTransform(lng: number, lat: number): number[] {
  const [l, p] = [(lng * Math.PI) / 180, (lat * Math.PI) / 180];
  const [x, y, z] = ecef(lng, lat, 0);
  return [
    -Math.sin(l), Math.cos(l), 0, 0,
    -Math.sin(p) * Math.cos(l), -Math.sin(p) * Math.sin(l), Math.cos(p), 0,
    Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p), 0,
    x, y, z, 1,
  ];
}

/** A tile's bounding box in local east-north-up metres: centre, then the three half-axes. */
export function localBox(cx: number, cy: number, hx: number, hy: number, top: number): number[] {
  return [cx, cy, top / 2, hx, 0, 0, 0, hy, 0, 0, 0, top / 2];
}

/** A node of tileset.json. */
export interface TileJson {
  boundingVolume: { box: number[] };
  geometricError: number;
  refine?: string;
  transform?: number[];
  content: { uri: string };
  children?: TileJson[];
}

/** Pads a string with spaces so that `offset + length` is a multiple of 8, as the formats ask. */
function padJson(json: string, offset: number): Uint8Array {
  let text = json;
  while ((offset + text.length) % 8 !== 0) text += ' ';
  return new TextEncoder().encode(text);
}

/** Wraps a feature table (and an optional glb) in the 28-byte header b3dm and pnts share. */
export function container(magic: 'b3dm' | 'pnts', featureJson: object, featureBinary: Uint8Array, glb?: Uint8Array): Uint8Array<ArrayBuffer> {
  const json = padJson(JSON.stringify(featureJson), 28);
  const binPad = (8 - (featureBinary.length % 8)) % 8;
  const total = 28 + json.length + featureBinary.length + binPad + (glb?.length ?? 0);
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  out.set(new TextEncoder().encode(magic), 0);
  view.setUint32(4, 1, true);
  view.setUint32(8, total, true);
  view.setUint32(12, json.length, true);
  view.setUint32(16, featureBinary.length + binPad, true);
  view.setUint32(20, 0, true);
  view.setUint32(24, 0, true);
  out.set(json, 28);
  out.set(featureBinary, 28 + json.length);
  if (glb) out.set(glb, 28 + json.length + featureBinary.length + binPad);
  return out;
}

/** One flat-coloured mesh: glTF Y-up positions and normals, triangle indices. */
export interface Primitive {
  positions: number[];
  normals: number[];
  indices: number[];
  color: [number, number, number];
}

/** Adds an upright box (east-north-up metres, base on the ground) to a primitive, as glTF Y-up. */
export function addBox(p: Primitive, x0: number, x1: number, y0: number, y1: number, h: number): void {
  // Faces as east-north-up corners, counter-clockwise seen from outside; glTF is (x, z, -y).
  const faces: [number[][], number[]][] = [
    [[[x0, y0, h], [x1, y0, h], [x1, y1, h], [x0, y1, h]], [0, 0, 1]],
    [[[x0, y0, 0], [x1, y0, 0], [x1, y0, h], [x0, y0, h]], [0, -1, 0]],
    [[[x1, y1, 0], [x0, y1, 0], [x0, y1, h], [x1, y1, h]], [0, 1, 0]],
    [[[x1, y0, 0], [x1, y1, 0], [x1, y1, h], [x1, y0, h]], [1, 0, 0]],
    [[[x0, y1, 0], [x0, y0, 0], [x0, y0, h], [x0, y1, h]], [-1, 0, 0]],
  ];
  for (const [corners, n] of faces) {
    const base = p.positions.length / 3;
    for (const [x, y, z] of corners) {
      p.positions.push(x!, z!, -y!);
      p.normals.push(n[0]!, n[2]!, -n[1]!);
    }
    p.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
}

/** A glb with one mesh; each primitive with triangles becomes one primitive with its own colour. */
export function buildGlb(prims: Primitive[]): Uint8Array<ArrayBuffer> {
  const used = prims.filter((p) => p.indices.length > 0);
  const chunks: Uint8Array[] = [];
  const bufferViews: object[] = [];
  const accessors: object[] = [];
  let offset = 0;
  const push = (data: Float32Array | Uint16Array, target: number): number => {
    const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    const padded = new Uint8Array(Math.ceil(bytes.length / 4) * 4);
    padded.set(bytes);
    chunks.push(padded);
    bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: bytes.length, target });
    offset += padded.length;
    return bufferViews.length - 1;
  };
  const primitives = used.map((p, i) => {
    const pos = new Float32Array(p.positions);
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let k = 0; k < pos.length; k++) {
      min[k % 3] = Math.min(min[k % 3]!, pos[k]!);
      max[k % 3] = Math.max(max[k % 3]!, pos[k]!);
    }
    accessors.push({ bufferView: push(pos, 34962), componentType: 5126, count: pos.length / 3, type: 'VEC3', min, max });
    const position = accessors.length - 1;
    accessors.push({ bufferView: push(new Float32Array(p.normals), 34962), componentType: 5126, count: pos.length / 3, type: 'VEC3' });
    const normal = accessors.length - 1;
    accessors.push({ bufferView: push(new Uint16Array(p.indices), 34963), componentType: 5123, count: p.indices.length, type: 'SCALAR' });
    return { attributes: { POSITION: position, NORMAL: normal }, indices: accessors.length - 1, material: i, mode: 4 };
  });
  const gltf = {
    asset: { version: '2.0' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives }],
    materials: used.map((p) => ({ pbrMetallicRoughness: { baseColorFactor: [p.color[0] / 255, p.color[1] / 255, p.color[2] / 255, 1], metallicFactor: 0, roughnessFactor: 0.85 } })),
    accessors,
    bufferViews,
    buffers: [{ byteLength: offset }],
  };
  let json = JSON.stringify(gltf);
  while (json.length % 4 !== 0) json += ' ';
  const jsonBytes = new TextEncoder().encode(json);
  const total = 12 + 8 + jsonBytes.length + 8 + offset;
  const glb = new Uint8Array(total);
  const view = new DataView(glb.buffer);
  view.setUint32(0, 0x46546c67, true);
  view.setUint32(4, 2, true);
  view.setUint32(8, total, true);
  view.setUint32(12, jsonBytes.length, true);
  view.setUint32(16, 0x4e4f534a, true);
  glb.set(jsonBytes, 20);
  view.setUint32(20 + jsonBytes.length, offset, true);
  view.setUint32(24 + jsonBytes.length, 0x004e4942, true);
  let at = 28 + jsonBytes.length;
  for (const c of chunks) {
    glb.set(c, at);
    at += c.length;
  }
  return glb;
}
