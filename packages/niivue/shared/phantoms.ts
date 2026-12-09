// Volumes made from geometry: a CT head, the Shepp-Logan phantom, DTI maps
import { DT, MNI2MM, mni152Voxels, niftiBytes, once, sampleMNI, seeded, voxToMM, type FileRef } from './data.ts';

/** Signed distance-like value: < 1 inside the ellipsoid centred at c with radii r (mm). */
const ell = (x: number, y: number, z: number, c: number[], r: number[]): number =>
  ((x - c[0]!) / r[0]!) ** 2 + ((y - c[1]!) / r[1]!) ** 2 + ((z - c[2]!) / r[2]!) ** 2;

/** Hounsfield units of the CT head at (x, y, z) mm. */
function ctValue(x: number, y: number, z: number, rand: () => number): number {
  const noise = (rand() - 0.5) * 12;
  // Electrode contacts on the scalp: tiny metal beads, the brightest thing in the scan.
  for (let a = 0; a < 10; a++) {
    const t = (a / 10) * Math.PI * 2;
    const ex = Math.cos(t) * 80;
    const ey = Math.sin(t) * 98 - 8;
    if (ell(x, y, z, [ex, ey, 44], [3, 3, 3]) < 1) return 3000;
  }
  // The neck and a vertebral column below the skull.
  if (z < -52) {
    if (ell(x, y, 0, [0, -22, 0], [10, 10, 1]) < 1) return 900 + noise * 10;
    return ell(x, y, 0, [0, -10, 0], [46, 44, 1]) < 1 ? 40 + noise : -1000;
  }
  const head = ell(x, y, z, [0, -8, 6], [80, 98, 86]);
  if (head > 1) return -1000 + noise;
  const skullIn = ell(x, y, z, [0, -8, 8], [70, 88, 76]);
  const skullOut = ell(x, y, z, [0, -8, 7], [75, 93, 81]);
  if (skullOut > 1) return -90 + noise; // skin and subcutaneous fat
  // Eyes, with a dense lens at the front of each globe.
  for (const side of [-1, 1]) {
    if (ell(x, y, z, [side * 32, 72, -18], [3, 2, 3]) < 1) return 90 + noise;
    if (ell(x, y, z, [side * 32, 64, -18], [12, 12, 12]) < 1) return 12 + noise;
  }
  // Air in the frontal and maxillary sinuses.
  if (ell(x, y, z, [0, 70, 8], [18, 8, 12]) < 1) return -950 + noise;
  if (ell(x, y, z, [0, 60, -38], [26, 16, 14]) < 1) return -900 + noise;
  if (skullIn > 1) {
    // Compact bone outside, spongy diploe in the middle of the skull.
    const mid = Math.abs(skullIn - 1) < 0.04 || Math.abs(skullOut - 1) < 0.04;
    return (mid ? 1500 : 700) + noise * 8;
  }
  // Brain: lateral ventricles, a bleed (acute blood is brighter than brain), grey and white matter.
  for (const side of [-1, 1]) if (ell(x, y, z, [side * 12, -10, 18], [7, 30, 9]) < 1) return 6 + noise;
  if (ell(x, y, z, [38, 20, 30], [11, 13, 10]) < 1) return 68 + noise;
  const deep = ell(x, y, z, [0, -10, 10], [52, 70, 56]);
  return (deep < 1 ? 28 : 38) + noise;
}

/** A CT head (int16 Hounsfield units, 1.5 mm): skull, sinuses, eyes, ventricles, a bleed, electrodes. */
export function ctHead(): Promise<FileRef> {
  return once('ct-head.nii', () => {
    const dims = [112, 136, 120];
    const affine = [1.5, 0, 0, -84, 0, 1.5, 0, -112, 0, 0, 1.5, -92, 0, 0, 0, 1];
    const [nx, ny, nz] = dims as [number, number, number];
    const img = new Int16Array(nx * ny * nz);
    const rand = seeded(3);
    for (let k = 0, n = 0; k < nz; k++)
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++, n++) {
          const [x, y, z] = voxToMM(affine, i, j, k);
          img[n] = Math.round(ctValue(x, y, z, rand));
        }
    return niftiBytes(dims, [1.5, 1.5, 1.5], affine, DT.INT16, img);
  });
}

/** The 3D Shepp-Logan head phantom: [intensity, centre, radii] of each ellipsoid, in mm/100. */
const SHEPP: [number, number[], number[]][] = [
  [1, [0, 0, 0], [0.69, 0.92, 0.9]],
  [-0.8, [0, 0, 0], [0.6624, 0.874, 0.88]],
  [-0.2, [-0.22, 0, -0.25], [0.41, 0.16, 0.21]],
  [-0.2, [0.22, 0, -0.25], [0.31, 0.11, 0.22]],
  [0.2, [0, 0.35, -0.25], [0.21, 0.25, 0.5]],
  [0.2, [0, 0.1, -0.25], [0.046, 0.046, 0.046]],
  [0.1, [-0.08, -0.65, -0.25], [0.046, 0.023, 0.02]],
  [0.1, [0.06, -0.65, -0.25], [0.046, 0.023, 0.02]],
  [0.2, [0.06, -0.105, 0.625], [0.056, 0.04, 0.1]],
  [-0.2, [0, 0.1, 0.625], [0.056, 0.056, 0.1]],
];

/** The Shepp-Logan phantom (uint8, 96³ voxels of 2 mm), the classic tomography test object. */
export function sheppLogan(): Promise<FileRef> {
  return once('shepp-logan.nii', () => {
    const n = 96;
    const img = new Uint8Array(n * n * n);
    for (let k = 0, p = 0; k < n; k++)
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++, p++) {
          const [x, y, z] = [(i / (n - 1)) * 2 - 1, (j / (n - 1)) * 2 - 1, (k / (n - 1)) * 2 - 1];
          let v = 0;
          for (const [a, c, r] of SHEPP) if (ell(x, y, z, c, r) <= 1) v += a;
          img[p] = Math.round(Math.max(0, v) * 250);
        }
    return niftiBytes([n, n, n], [2, 2, 2], [2, 0, 0, -95, 0, 2, 0, -95, 0, 0, 2, -95, 0, 0, 0, 1], DT.UINT8, img);
  });
}

/** Principal fibre direction at (x, y, z) mm: three bundles blended smoothly by distance. */
function fibre(x: number, y: number, z: number): [number, number, number] {
  const g = (d: number, w: number): number => Math.exp(-(d * d) / (2 * w * w));
  const ax = Math.abs(x);
  // Corpus callosum: left-right fibres arching over the ventricles, strongest near the midline.
  const cc = g(z - 18 - 0.004 * x * x, 9) * g(x, 38) * g(y + 4, 34);
  // Corticospinal tracts: superior-inferior fibres either side of the midline.
  const cst = g(ax - 24, 9) * g(y + 16, 16);
  // Longitudinal fasciculi and cingulum: anterior-posterior fibres everywhere else.
  const ap = 0.35 + g(ax - 38, 10) + g(ax - 6, 6) * g(z - 34, 8);
  const v: [number, number, number] = [cc * 2.2 + 0.08, ap + 0.05 * Math.sin(z / 9), cst * 2 + 0.12 * Math.cos(y / 14)];
  // Fibres arching over the top bend towards the vertex.
  v[2] += cc * (x / 60) * Math.sign(x);
  return v;
}

/** Fractional anisotropy (float32, 2 mm) and its principal eigenvector V1 (float32, 3 frames). */
let dti: Promise<{ fa: FileRef; v1: FileRef }> | null = null;
export function dtiMaps(): Promise<{ fa: FileRef; v1: FileRef }> {
  dti ??= makeDti();
  return dti;
}

function makeDti(): Promise<{ fa: FileRef; v1: FileRef }> {
  const maps = (async () => {
    const mni = await mni152Voxels();
    const [nx, ny, nz] = MNI2MM.dims as [number, number, number];
    const nvox = nx * ny * nz;
    const fa = new Float32Array(nvox);
    const v1 = new Float32Array(nvox * 3);
    for (let k = 0, n = 0; k < nz; k++)
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++, n++) {
          const [x, y, z] = voxToMM(MNI2MM.affine, i, j, k);
          const t1 = sampleMNI(mni, x, y, z);
          if (t1 < 30) continue;
          const [dx, dy, dz] = fibre(x, y, z);
          const len = Math.hypot(dx, dy, dz) || 1;
          // White matter (bright on T1) is anisotropic; grey matter much less so.
          fa[n] = 0.08 + 0.72 * Math.min(1, Math.max(0, (t1 - 120) / 90));
          v1[n] = dx / len;
          v1[n + nvox] = dy / len;
          v1[n + 2 * nvox] = dz / len;
        }
    return { fa, v1 };
  })();
  return Promise.all([
    once('dti_FA.nii', async () =>
      niftiBytes(MNI2MM.dims, MNI2MM.pixDims, MNI2MM.affine, DT.FLOAT32, (await maps).fa),
    ),
    once('dti_V1.nii', async () =>
      niftiBytes([...MNI2MM.dims, 3], [...MNI2MM.pixDims, 1], MNI2MM.affine, DT.FLOAT32, (await maps).v1),
    ),
  ]).then(([fa, v1]) => ({ fa, v1 }));
}
