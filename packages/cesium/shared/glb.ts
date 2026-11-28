// Packs triangles made in code into a GLB, returned as a data: URL
/**
 * The gallery loads no model files: every model is triangles built in ./models.ts and packed
 * here into one GLB (JSON chunk + one binary buffer), then handed to Cesium as a
 * `data:model/gltf-binary;base64,…` URL, which `Model.fromGltfAsync({ url })` and
 * `ModelGraphics.uri` both accept. glTF is Y-up with +X forward for our vehicles; Cesium turns
 * Y-up into its Z-up frame on load.
 */

export interface Part {
  /** Node name: models.ts names the parts so examples can find them (`model.getNode(name)`). */
  name: string;
  positions: number[];
  normals: number[];
  indices: number[];
  /** Optional per-vertex texture coordinates (TEXCOORD_0). */
  uvs?: number[];
  /** Base colour, linear RGBA 0–1. */
  color: [number, number, number, number];
  metallic?: number;
  roughness?: number;
  /** Emissive colour, linear RGB. */
  emissive?: [number, number, number];
  /** Node translation, in model units (metres). */
  translation?: [number, number, number];
  /** Keyframed rotation about one axis, looping: makes a glTF animation named `<name>-spin`. */
  spin?: { axis: [number, number, number]; seconds: number };
}

type Json = Record<string, unknown>;

function quatAxisAngle(axis: [number, number, number], angle: number): number[] {
  const s = Math.sin(angle / 2);
  return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)];
}

function bounds(p: number[]): { min: number[]; max: number[] } {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k]!, p[i + k]!);
      max[k] = Math.max(max[k]!, p[i + k]!);
    }
  }
  return { min, max };
}

/** Packs `parts` into a GLB and returns it as a data: URL. */
export function glbUrl(parts: Part[]): string {
  const chunks: Uint8Array[] = [];
  let length = 0;
  const bufferViews: Json[] = [];
  const accessors: Json[] = [];
  const add = (data: Float32Array | Uint16Array | Uint32Array, accessor: Json, target?: number): number => {
    const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    bufferViews.push({ buffer: 0, byteOffset: length, byteLength: bytes.byteLength, ...(target ? { target } : {}) });
    chunks.push(bytes);
    length += bytes.byteLength;
    const pad = (4 - (length % 4)) % 4;
    if (pad) {
      chunks.push(new Uint8Array(pad));
      length += pad;
    }
    accessors.push({ bufferView: bufferViews.length - 1, ...accessor });
    return accessors.length - 1;
  };

  const meshes: Json[] = [];
  const materials: Json[] = [];
  const nodes: Json[] = [];
  const animations: Json[] = [];
  for (const part of parts) {
    const count = part.positions.length / 3;
    const pos = add(new Float32Array(part.positions), { componentType: 5126, count, type: 'VEC3', ...bounds(part.positions) }, 34962);
    const nor = add(new Float32Array(part.normals), { componentType: 5126, count, type: 'VEC3' }, 34962);
    const attributes: Json = { POSITION: pos, NORMAL: nor };
    if (part.uvs) attributes.TEXCOORD_0 = add(new Float32Array(part.uvs), { componentType: 5126, count, type: 'VEC2' }, 34962);
    const big = count > 65535;
    const idx = add(big ? new Uint32Array(part.indices) : new Uint16Array(part.indices), {
      componentType: big ? 5125 : 5123,
      count: part.indices.length,
      type: 'SCALAR',
    }, 34963);
    materials.push({
      name: part.name,
      pbrMetallicRoughness: {
        baseColorFactor: part.color,
        metallicFactor: part.metallic ?? 0,
        roughnessFactor: part.roughness ?? 0.7,
      },
      ...(part.emissive ? { emissiveFactor: part.emissive } : {}),
      ...(part.color[3] < 1 ? { alphaMode: 'BLEND' } : {}),
    });
    meshes.push({ name: part.name, primitives: [{ attributes, indices: idx, material: materials.length - 1 }] });
    nodes.push({ name: part.name, mesh: meshes.length - 1, ...(part.translation ? { translation: part.translation } : {}) });

    if (part.spin) {
      const steps = 4;
      const times = Array.from({ length: steps + 1 }, (_, i) => (part.spin!.seconds * i) / steps);
      const rotations = times.flatMap((_, i) => quatAxisAngle(part.spin!.axis, (2 * Math.PI * i) / steps));
      const input = add(new Float32Array(times), { componentType: 5126, count: times.length, type: 'SCALAR', min: [0], max: [part.spin.seconds] });
      const output = add(new Float32Array(rotations), { componentType: 5126, count: times.length, type: 'VEC4' });
      animations.push({
        name: `${part.name}-spin`,
        samplers: [{ input, output, interpolation: 'LINEAR' }],
        channels: [{ sampler: 0, target: { node: nodes.length - 1, path: 'rotation' } }],
      });
    }
  }

  const gltf: Json = {
    asset: { version: '2.0', generator: 'showcases cesium/shared/glb.ts' },
    scene: 0,
    scenes: [{ nodes: nodes.map((_, i) => i) }],
    nodes,
    meshes,
    materials,
    accessors,
    bufferViews,
    buffers: [{ byteLength: length }],
    ...(animations.length ? { animations } : {}),
  };

  let json = new TextEncoder().encode(JSON.stringify(gltf));
  const jsonPad = (4 - (json.byteLength % 4)) % 4;
  if (jsonPad) json = new Uint8Array([...json, ...new Array<number>(jsonPad).fill(0x20)]);
  const total = 12 + 8 + json.byteLength + 8 + length;
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  view.setUint32(0, 0x46546c67, true); // 'glTF'
  view.setUint32(4, 2, true);
  view.setUint32(8, total, true);
  view.setUint32(12, json.byteLength, true);
  view.setUint32(16, 0x4e4f534a, true); // 'JSON'
  out.set(json, 20);
  let at = 20 + json.byteLength;
  view.setUint32(at, length, true);
  view.setUint32(at + 4, 0x004e4942, true); // 'BIN\0'
  at += 8;
  for (const c of chunks) {
    out.set(c, at);
    at += c.byteLength;
  }
  let binary = '';
  for (let i = 0; i < out.length; i += 0x8000) binary += String.fromCharCode(...out.subarray(i, i + 0x8000));
  return `data:model/gltf-binary;base64,${btoa(binary)}`;
}
