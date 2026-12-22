// Reads a GLB back and checks it: container, accessors, winding, skins, clips, morph targets
import { describe, expect, it } from 'vitest';

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Json = any;

const WIDTH: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const BYTES: Record<number, number> = { 5121: 1, 5123: 2, 5125: 4, 5126: 4 };

/** Splits a GLB into its JSON and BIN chunks, checking the container as it goes. */
export function parseGlb(glb: ArrayBuffer): { json: Json; bin: DataView } {
  const dv = new DataView(glb);
  expect(dv.getUint32(0, true)).toBe(0x46546c67);
  expect(dv.getUint32(4, true)).toBe(2);
  expect(dv.getUint32(8, true)).toBe(glb.byteLength);
  const jsonLength = dv.getUint32(12, true);
  expect(dv.getUint32(16, true)).toBe(0x4e4f534a);
  expect(jsonLength % 4).toBe(0);
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(glb, 20, jsonLength)));
  const binAt = 20 + jsonLength;
  const binLength = dv.getUint32(binAt, true);
  expect(dv.getUint32(binAt + 4, true)).toBe(0x004e4942);
  expect(binLength % 4).toBe(0);
  expect(binAt + 8 + binLength).toBe(glb.byteLength);
  expect(json.asset.version).toBe('2.0');
  expect(json.buffers).toHaveLength(1);
  expect(json.buffers[0].byteLength).toBe(binLength);
  return { json, bin: new DataView(glb, binAt + 8, binLength) };
}

/** Reads an accessor as a flat number array, checking it lies inside its bufferView. */
export function readAccessor(json: Json, bin: DataView, index: number): number[] {
  const acc = json.accessors[index];
  const view = json.bufferViews[acc.bufferView];
  const width = WIDTH[acc.type] as number;
  const size = BYTES[acc.componentType] as number;
  expect(view.byteOffset % 4).toBe(0);
  expect(view.byteOffset + view.byteLength).toBeLessThanOrEqual(bin.byteLength);
  expect((acc.byteOffset ?? 0) + acc.count * width * size).toBeLessThanOrEqual(view.byteLength);
  const out: number[] = [];
  for (let i = 0; i < acc.count * width; i++) {
    const at = view.byteOffset + (acc.byteOffset ?? 0) + i * size;
    out.push(
      acc.componentType === 5126 ? bin.getFloat32(at, true) : acc.componentType === 5125 ? bin.getUint32(at, true) : acc.componentType === 5123 ? bin.getUint16(at, true) : bin.getUint8(at),
    );
  }
  return out;
}

/** Registers the checks every generated model must pass: `models` are [name, function returning the GLB]. */
export function describeGlbs(models: [string, () => ArrayBuffer][]): void {
  describe.each(models)('%s.glb', (_name, make) => {
    const { json, bin } = parseGlb(make());

    it('has accessors inside their views, with the right targets, bounds and index ranges', () => {
      for (const mesh of json.meshes) {
        for (const p of mesh.primitives) {
          const count = json.accessors[p.attributes.POSITION].count;
          for (const [semantic, index] of Object.entries<number>(p.attributes)) {
            const acc = json.accessors[index];
            expect(acc.count, semantic).toBe(count);
            expect(json.bufferViews[acc.bufferView].target).toBe(34962);
          }
          const positions = readAccessor(json, bin, p.attributes.POSITION);
          const acc = json.accessors[p.attributes.POSITION];
          for (let k = 0; k < 3; k++) {
            const axis = positions.filter((_, i) => i % 3 === k);
            expect(acc.min[k]).toBeCloseTo(Math.min(...axis), 5);
            expect(acc.max[k]).toBeCloseTo(Math.max(...axis), 5);
          }
          const indices = readAccessor(json, bin, p.indices);
          expect(json.bufferViews[json.accessors[p.indices].bufferView].target).toBe(34963);
          expect(indices.length % 3).toBe(0);
          expect(Math.max(...indices)).toBeLessThan(count);
          if (p.attributes.NORMAL) {
            const n = readAccessor(json, bin, p.attributes.NORMAL);
            for (let i = 0; i < n.length; i += 3) expect(Math.hypot(n[i]!, n[i + 1]!, n[i + 2]!)).toBeCloseTo(1, 3);
          }
          expect(json.materials[p.material]).toBeDefined();
        }
      }
    });

    it('winds every closed primitive counter-clockwise (positive volume)', () => {
      for (const mesh of json.meshes) {
        for (const p of mesh.primitives) {
          const v = readAccessor(json, bin, p.attributes.POSITION);
          const idx = readAccessor(json, bin, p.indices);
          let volume = 0;
          for (let t = 0; t < idx.length; t += 3) {
            const [a, b, c] = [idx[t]! * 3, idx[t + 1]! * 3, idx[t + 2]! * 3];
            // Signed tetrahedron volume against the origin: a . (b x c) / 6.
            volume +=
              (v[a]! * (v[b + 1]! * v[c + 2]! - v[b + 2]! * v[c + 1]!) -
                v[a + 1]! * (v[b]! * v[c + 2]! - v[b + 2]! * v[c]!) +
                v[a + 2]! * (v[b]! * v[c + 1]! - v[b + 1]! * v[c]!)) /
              6;
          }
          expect(volume, mesh.name).toBeGreaterThan(0);
        }
      }
    });

    it('binds skins: joint indices in range, weights sum to one, one matrix per joint', () => {
      for (const skin of json.skins ?? []) {
        const ibm = json.accessors[skin.inverseBindMatrices];
        expect(ibm.type).toBe('MAT4');
        expect(ibm.count).toBe(skin.joints.length);
        for (const j of skin.joints) expect(json.nodes[j]).toBeDefined();
      }
      for (const node of json.nodes) {
        if (node.skin === undefined) continue;
        const joints = json.skins[node.skin].joints.length;
        for (const p of json.meshes[node.mesh].primitives) {
          const j = readAccessor(json, bin, p.attributes.JOINTS_0);
          const w = readAccessor(json, bin, p.attributes.WEIGHTS_0);
          expect(Math.max(...j)).toBeLessThan(joints);
          for (let i = 0; i < w.length; i += 4) expect(w[i]! + w[i + 1]! + w[i + 2]! + w[i + 3]!).toBeCloseTo(1, 4);
        }
      }
    });

    it('has animation samplers whose input and output counts agree and that loop', () => {
      for (const anim of json.animations ?? []) {
        expect(anim.name).toBeTruthy();
        for (const ch of anim.channels) {
          const sampler = anim.samplers[ch.sampler];
          const input = json.accessors[sampler.input];
          const output = json.accessors[sampler.output];
          const node = json.nodes[ch.target.node];
          expect(node).toBeDefined();
          const per = ch.target.path === 'rotation' ? 4 : ch.target.path === 'weights' ? json.meshes[node.mesh].primitives[0].targets.length : 3;
          expect(output.count * WIDTH[output.type]!, `${anim.name}/${node.name}`).toBe(input.count * per);
          expect(input.min).toBeDefined();
          expect(input.max).toBeDefined();
          const times = readAccessor(json, bin, sampler.input);
          expect(times[0]).toBe(0);
          times.forEach((t, i) => i && expect(t).toBeGreaterThan(times[i - 1]!));
          expect(input.max[0]).toBeCloseTo(times[times.length - 1]!, 5);
          const values = readAccessor(json, bin, sampler.output);
          for (let k = 0; k < per; k++) expect(values[values.length - per + k]).toBeCloseTo(values[k]!, 4);
          if (ch.target.path === 'rotation') {
            for (let i = 0; i < values.length; i += 4) expect(Math.hypot(values[i]!, values[i + 1]!, values[i + 2]!, values[i + 3]!)).toBeCloseTo(1, 4);
          }
        }
      }
    });

    it('has morph targets matching the POSITION count', () => {
      for (const mesh of json.meshes) {
        for (const p of mesh.primitives) {
          const count = json.accessors[p.attributes.POSITION].count;
          for (const t of p.targets ?? []) {
            for (const index of Object.values<number>(t)) expect(json.accessors[index].count).toBe(count);
            expect(json.accessors[t.POSITION].min).toBeDefined();
          }
          if (p.targets) {
            expect(mesh.extras.targetNames).toHaveLength(p.targets.length);
            expect(mesh.weights).toHaveLength(p.targets.length);
          }
        }
      }
    });
  });
}
