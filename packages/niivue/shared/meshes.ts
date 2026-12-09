// Meshes made in code: MNI152 cortex (MZ3), vertex layers and fibre tracts (TCK)
import { mni152Voxels, once, sampleMNI, seeded, type FileRef } from './data.ts';
import { convexity, surfaceNets } from './surface.ts';

export interface Hemisphere {
  /** Vertex positions in MNI millimetres, xyz per vertex. */
  pts: Float32Array;
  /** Triangle vertex indices, three per triangle, counter-clockwise from outside. */
  tris: Uint32Array;
  /** Convexity per vertex (positive on gyri, negative in sulci), the way FreeSurfer stores curvature. */
  depth: Float32Array;
}

/** Grid the hemisphere surfaces are extracted on: 1.5 mm over the MNI152 brain. */
const STEP = 1.5;
const ORIGIN = [-78, -114, -74] as const;
const GRID: [number, number, number] = [105, 128, 108];

/** MNI152 intensity on the grid, blurred once and kept to one side of the midline. */
async function hemisphereField(side: 'lh' | 'rh'): Promise<Float32Array> {
  const mni = await mni152Voxels();
  const [nx, ny, nz] = GRID;
  const raw = new Float32Array(nx * ny * nz);
  for (let k = 0, n = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++, n++) {
        const x = ORIGIN[0] + i * STEP;
        // A 3 mm gap at the midline separates the hemispheres.
        if (side === 'lh' ? x > -1.5 : x < 1.5) continue;
        raw[n] = sampleMNI(mni, x, ORIGIN[1] + j * STEP, ORIGIN[2] + k * STEP);
      }
  // A 3×3×3 box blur turns the voxel staircase into a smooth surface.
  const out = new Float32Array(raw.length);
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        let sum = 0;
        for (let c = -1; c <= 1; c++)
          for (let b = -1; b <= 1; b++)
            for (let a = -1; a <= 1; a++) sum += raw[i + a + nx * (j + b + ny * (k + c))]!;
        out[i + nx * (j + ny * k)] = sum / 27;
      }
  return out;
}

const hemis = new Map<string, Promise<Hemisphere>>();
/**
 * A cortical hemisphere ('lh' left, 'rh' right): the boundary of the MNI152 brain on that side,
 * extracted with surface nets, so its folds are the template's own.
 */
export function hemisphere(side: 'lh' | 'rh'): Promise<Hemisphere> {
  let h = hemis.get(side);
  if (!h) {
    h = hemisphereField(side).then((field) => {
      const s = surfaceNets(field, GRID, 70, (i, j, k) => [
        ORIGIN[0] + i * STEP,
        ORIGIN[1] + j * STEP,
        ORIGIN[2] + k * STEP,
      ]);
      return { ...s, depth: convexity(s) };
    });
    hemis.set(side, h);
  }
  return h;
}

/** MZ3 bytes (Surf Ice's mesh format): faces and vertices, plus optional per-vertex scalars. */
export function mz3(pts: Float32Array | null, tris: Uint32Array | null, scalars: Float32Array | null = null): Uint8Array<ArrayBuffer> {
  const nvert = pts ? pts.length / 3 : scalars!.length;
  const nface = tris ? tris.length / 3 : 0;
  const attr = (tris ? 1 : 0) | (pts ? 2 : 0) | (scalars ? 8 : 0);
  const size = 16 + nface * 12 + (pts ? nvert * 12 : 0) + (scalars ? scalars.length * 4 : 0);
  const buf = new ArrayBuffer(size);
  const view = new DataView(buf);
  view.setUint16(0, 23117, true);
  view.setUint16(2, attr, true);
  view.setUint32(4, nface, true);
  view.setUint32(8, nvert, true);
  view.setUint32(12, 0, true);
  let pos = 16;
  for (const v of tris ?? []) view.setUint32((pos += 4) - 4, v, true);
  for (const v of pts ?? []) view.setFloat32((pos += 4) - 4, v, true);
  for (const v of scalars ?? []) view.setFloat32((pos += 4) - 4, v, true);
  return new Uint8Array(buf);
}

/** A hemisphere's surface as an MZ3 file ('lh.mz3' or 'rh.mz3'). */
export function cortex(side: 'lh' | 'rh' = 'lh'): Promise<FileRef> {
  return once(`${side}.mz3`, async () => {
    const h = await hemisphere(side);
    return mz3(h.pts, h.tris);
  });
}

/** A per-vertex layer for a hemisphere (an MZ3 holding scalars only), made by `fn(x, y, z, depth)`. */
export function vertexLayer(
  name: string,
  side: 'lh' | 'rh',
  fn: (x: number, y: number, z: number, depth: number) => number,
): Promise<FileRef> {
  return once(name, async () => {
    const h = await hemisphere(side);
    const vals = new Float32Array(h.depth.length);
    for (let i = 0; i < vals.length; i++) vals[i] = fn(h.pts[i * 3]!, h.pts[i * 3 + 1]!, h.pts[i * 3 + 2]!, h.depth[i]!);
    return mz3(null, null, vals);
  });
}

/** TCK bytes (MRtrix's streamline format) for a list of streamlines, each a flat xyz array. */
export function tck(lines: number[][]): Uint8Array<ArrayBuffer> {
  const offset = 256;
  const nfloat = lines.reduce((s, l) => s + l.length + 3, 3);
  const buf = new ArrayBuffer(offset + nfloat * 4);
  const head = `mrtrix tracks\ndatatype: Float32LE\ncount: ${lines.length}\nfile: . ${offset}\nEND\n`;
  new Uint8Array(buf).set(new TextEncoder().encode(head));
  const f = new Float32Array(buf, offset);
  let p = 0;
  for (const l of lines) {
    f.set(l, p);
    p += l.length;
    f.set([NaN, NaN, NaN], p);
    p += 3;
  }
  f.set([Infinity, Infinity, Infinity], p);
  return new Uint8Array(buf);
}

/** Points along a quadratic Bézier from a through control c to b, jittered by j mm. */
function curve(a: number[], c: number[], b: number[], n: number, j: () => number[]): number[] {
  const out: number[] = [];
  const o = j();
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const w = Math.sin(Math.PI * t);
    for (let d = 0; d < 3; d++)
      out.push((1 - t) ** 2 * a[d]! + 2 * (1 - t) * t * c[d]! + t * t * b[d]! + o[d]! * (0.3 + w));
  }
  return out;
}

/** Three fibre bundles as a TCK file: corpus callosum, corticospinal tracts and arcuate fasciculi. */
export function tracts(): Promise<FileRef> {
  return once('tracts.tck', () => {
    const rand = seeded(5);
    const jit = (s: number) => () => [(rand() - 0.5) * s, (rand() - 0.5) * s, (rand() - 0.5) * s];
    const lines: number[][] = [];
    for (let i = 0; i < 260; i++) {
      // Corpus callosum: left cortex arching over the midline to the right cortex.
      const y = -40 + rand() * 70;
      const z = 30 + rand() * 25;
      lines.push(curve([-48, y, z], [0, y, 6], [48, y, z], 40, jit(4)));
    }
    for (const side of [-1, 1])
      for (let i = 0; i < 140; i++) {
        // Corticospinal: motor cortex down through the internal capsule to the brainstem.
        const x = side * (20 + rand() * 24);
        lines.push(curve([x, -20 + (rand() - 0.5) * 20, 66], [side * 22, -16, 10], [side * 8, -28, -50], 40, jit(3)));
        // Arcuate: frontal speech areas around the Sylvian fissure to the temporal lobe.
        lines.push(curve([side * 44, 18, 20], [side * 46, -46, 32], [side * 52, -30, -12], 40, jit(5)));
      }
    return tck(lines);
  });
}

/** Named regions of a resting-state network, at MNI millimetre centres. */
export const REGIONS: { name: string; xyz: [number, number, number] }[] = [
  { name: 'L motor', xyz: [-38, -22, 58] },
  { name: 'R motor', xyz: [40, -24, 56] },
  { name: 'L visual', xyz: [-12, -92, 2] },
  { name: 'R visual', xyz: [14, -90, 4] },
  { name: 'L auditory', xyz: [-54, -22, 8] },
  { name: 'R auditory', xyz: [56, -18, 6] },
  { name: 'Precuneus', xyz: [0, -56, 30] },
  { name: 'Medial PFC', xyz: [0, 50, -6] },
  { name: 'L angular', xyz: [-46, -66, 32] },
  { name: 'R angular', xyz: [48, -62, 30] },
  { name: 'L insula', xyz: [-36, 10, 2] },
  { name: 'R insula', xyz: [38, 10, 2] },
];
