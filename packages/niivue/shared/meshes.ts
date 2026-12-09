// Meshes made in code: folded cortex (MZ3), vertex layers and fibre tracts (TCK)
import { once, seeded, type FileRef } from './data.ts';

/** An icosphere: unit-sphere vertices and counter-clockwise triangles, subdivided `level` times. */
function icosphere(level: number): { pts: number[][]; tris: number[][] } {
  const t = (1 + Math.sqrt(5)) / 2;
  const pts = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t],
    [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ].map((p) => norm(p));
  let tris = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2],
    [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5],
    [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];
  for (let l = 0; l < level; l++) {
    const mid = new Map<string, number>();
    const half = (a: number, b: number): number => {
      const key = a < b ? `${a},${b}` : `${b},${a}`;
      let m = mid.get(key);
      if (m === undefined) {
        m = pts.length;
        pts.push(norm(pts[a]!.map((v, i) => v + pts[b]![i]!)));
        mid.set(key, m);
      }
      return m;
    };
    tris = tris.flatMap(([a, b, c]) => {
      const [ab, bc, ca] = [half(a!, b!), half(b!, c!), half(c!, a!)];
      return [[a!, ab, ca], [b!, bc, ab], [c!, ca, bc], [ab, bc, ca]];
    });
  }
  return { pts, tris };
}

function norm(p: number[]): number[] {
  const l = Math.hypot(p[0]!, p[1]!, p[2]!);
  return p.map((v) => v / l);
}

/** Folding depth at a point: ridged waves, positive on gyri, negative in sulci (mm). */
function fold(x: number, y: number, z: number): number {
  const w1 = Math.sin(0.21 * y + 1.6 * Math.sin(0.11 * z) + 0.8 * Math.sin(0.09 * x));
  const w2 = Math.sin(0.17 * z - 1.2 * Math.cos(0.13 * y) + 0.5 * Math.sin(0.15 * x));
  return 2.6 * (0.7 - Math.abs(w1)) + 1.4 * (0.7 - Math.abs(w2));
}

export interface Hemisphere {
  /** Vertex positions in MNI millimetres, xyz per vertex. */
  pts: Float32Array;
  /** Triangle vertex indices, three per triangle, counter-clockwise from outside. */
  tris: Uint32Array;
  /** Folding depth per vertex (positive on gyri), the way FreeSurfer stores curvature. */
  depth: Float32Array;
}

const hemis = new Map<string, Hemisphere>();
/** A folded cortical hemisphere in MNI space ('lh' left, 'rh' right): 10,242 vertices. */
export function hemisphere(side: 'lh' | 'rh'): Hemisphere {
  let h = hemis.get(side);
  if (h) return h;
  const sign = side === 'lh' ? -1 : 1;
  const { pts, tris } = icosphere(5);
  const out = new Float32Array(pts.length * 3);
  const depth = new Float32Array(pts.length);
  pts.forEach(([ux, uy, uz], i) => {
    let x = sign * 36 + ux! * 34;
    const y = -18 + uy! * 86 + (uz! < -0.2 && uy! > -0.3 ? 10 * uy! : 0);
    let z = 14 + uz! * 58;
    // A flat medial wall, and a temporal lobe that hangs below the frontal lobe.
    if (sign * x < 3) x = sign * (3 + Math.abs(ux!) * 2);
    if (uz! < -0.3 && uy! > -0.5 && uy! < 0.4) z -= 14 * (-uz! - 0.3);
    const d = fold(x, y, z);
    const n = norm([x - sign * 36, (y + 18) / 2.5, (z - 14) / 1.7]);
    out.set([x + n[0]! * d, y + n[1]! * d, z + n[2]! * d], i * 3);
    depth[i] = d;
  });
  const flat = new Uint32Array(tris.length * 3);
  tris.forEach(([a, b, c], i) => flat.set(sign > 0 ? [a!, b!, c!] : [a!, c!, b!], i * 3));
  h = { pts: out, tris: flat, depth };
  hemis.set(side, h);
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
  return once(`${side}.mz3`, () => {
    const h = hemisphere(side);
    return mz3(h.pts, h.tris);
  });
}

/** A per-vertex layer for a hemisphere (an MZ3 holding scalars only), made by `fn(x, y, z, depth)`. */
export function vertexLayer(
  name: string,
  side: 'lh' | 'rh',
  fn: (x: number, y: number, z: number, depth: number) => number,
): Promise<FileRef> {
  return once(name, () => {
    const h = hemisphere(side);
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
