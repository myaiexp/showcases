// Volumes made in code on the MNI grid: t-maps, atlases and an fMRI run
import { DT, MNI2MM, mni152Voxels, niftiBytes, once, sampleMNI, seeded, voxToMM, type FileRef } from './data.ts';

type Peak = [x: number, y: number, z: number, height: number, width: number];

/** Activation (positive) and deactivation (negative) peaks in MNI millimetres. */
const PEAKS: Peak[] = [
  [-38, -22, 58, 7.5, 7], // left motor cortex
  [40, -24, 56, 5.5, 6], // right motor cortex
  [-12, -92, 2, 8, 8], // left primary visual cortex
  [14, -90, 4, 7.5, 8], // right primary visual cortex
  [-54, -22, 8, 6, 7], // left auditory cortex
  [56, -18, 6, 5, 7], // right auditory cortex
  [-44, 14, 24, 4.5, 6], // Broca's area
  [0, -56, 30, -6.5, 9], // precuneus (default mode network)
  [0, 50, -6, -5.5, 9], // medial prefrontal (default mode network)
  [-46, -66, 32, -4.5, 7], // left angular gyrus
  [48, -62, 30, -4, 7], // right angular gyrus
];

/** Sum of Gaussian peaks at a millimetre position. */
function peakValue(peaks: Peak[], x: number, y: number, z: number): number {
  let v = 0;
  for (const [px, py, pz, h, w] of peaks) {
    const d2 = (x - px) ** 2 + (y - py) ** 2 + (z - pz) ** 2;
    v += h * Math.exp(-d2 / (2 * w * w));
  }
  return v;
}

/** Brain mask on the 2 mm grid, taken from MNI152's own intensities. */
async function brainMask2mm(): Promise<Uint8Array> {
  const mni = await mni152Voxels();
  const [nx, ny, nz] = MNI2MM.dims as [number, number, number];
  const mask = new Uint8Array(nx * ny * nz);
  for (let k = 0, n = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++, n++) {
        const [x, y, z] = voxToMM(MNI2MM.affine, i, j, k);
        mask[n] = sampleMNI(mni, x, y, z) > 30 ? 1 : 0;
      }
  return mask;
}

/** A t-statistic map (float32, 2 mm): sensory and motor activations, default-mode deactivations. */
export function statMap(): Promise<FileRef> {
  return once('tstat.nii', async () => {
    const mask = await brainMask2mm();
    const rand = seeded(7);
    const [nx, ny, nz] = MNI2MM.dims as [number, number, number];
    const img = new Float32Array(nx * ny * nz);
    for (let k = 0, n = 0; k < nz; k++)
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++, n++) {
          if (!mask[n]) continue;
          const [x, y, z] = voxToMM(MNI2MM.affine, i, j, k);
          img[n] = peakValue(PEAKS, x, y, z) + (rand() - 0.5) * 1.6;
        }
    return niftiBytes(MNI2MM.dims, MNI2MM.pixDims, MNI2MM.affine, DT.FLOAT32, img);
  });
}

/** A second contrast (float32, 2 mm), shifted peaks, for examples that stack two overlays. */
export function statMap2(): Promise<FileRef> {
  return once('tstat2.nii', async () => {
    const mask = await brainMask2mm();
    const peaks: Peak[] = PEAKS.filter((p) => p[3] > 0).map(([x, y, z, h, w]) => [x + 10, y + 12, z - 6, h * 0.8, w]);
    const [nx, ny, nz] = MNI2MM.dims as [number, number, number];
    const img = new Float32Array(nx * ny * nz);
    for (let k = 0, n = 0; k < nz; k++)
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++, n++) {
          if (!mask[n]) continue;
          const [x, y, z] = voxToMM(MNI2MM.affine, i, j, k);
          img[n] = peakValue(peaks, x, y, z);
        }
    return niftiBytes(MNI2MM.dims, MNI2MM.pixDims, MNI2MM.affine, DT.FLOAT32, img);
  });
}

/** The atlas's region names, index 0 first. Odd indices are left, even right (after 0). */
export const LOBES = [
  'background',
  'left frontal',
  'right frontal',
  'left parietal',
  'right parietal',
  'left temporal',
  'right temporal',
  'left occipital',
  'right occipital',
  'left cerebellum',
  'right cerebellum',
  'left deep grey',
  'right deep grey',
] as const;

/** The lobe a brain voxel at (x, y, z) mm falls in, as an index into LOBES (rough MNI boundaries). */
function lobeAt(x: number, y: number, z: number): number {
  const side = x < 0 ? 1 : 2;
  if (z < -22 && y < -42) return 8 + side; // cerebellum
  if (Math.abs(x) < 26 && Math.abs(y + 6) < 20 && Math.abs(z - 4) < 14) return 10 + side; // basal ganglia, thalamus
  if (y < -70) return 6 + side; // occipital
  if (z < 4 && Math.abs(x) > 30) return 4 + side; // temporal
  if (y > -16 + z * 0.1) return side; // frontal
  return 2 + side; // parietal
}

/** A label colormap for the lobe atlas (setColormapLabel's shape): related hues for left and right. */
export const LOBE_COLORMAP = (() => {
  const rgb: [number, number, number][] = [
    [0, 0, 0],
    [230, 80, 70], [250, 130, 110], // frontal
    [70, 160, 90], [110, 200, 130], // parietal
    [70, 110, 220], [110, 150, 250], // temporal
    [240, 200, 60], [250, 225, 110], // occipital
    [160, 90, 200], [190, 130, 230], // cerebellum
    [90, 90, 90], [140, 140, 140], // deep grey
  ];
  return {
    R: rgb.map((c) => c[0]),
    G: rgb.map((c) => c[1]),
    B: rgb.map((c) => c[2]),
    A: rgb.map((_, i) => (i === 0 ? 0 : 255)),
    I: rgb.map((_, i) => i),
    labels: [...LOBES],
  };
})();

/** A lobe atlas (uint8 labels, 2 mm) cut from the MNI152 brain. Pair it with LOBES. */
export function lobeAtlas(): Promise<FileRef> {
  return once('lobes.nii', async () => {
    const mask = await brainMask2mm();
    const [nx, ny, nz] = MNI2MM.dims as [number, number, number];
    const img = new Uint8Array(nx * ny * nz);
    for (let k = 0, n = 0; k < nz; k++)
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++, n++) {
          if (!mask[n]) continue;
          const [x, y, z] = voxToMM(MNI2MM.affine, i, j, k);
          img[n] = lobeAt(x, y, z);
        }
    return niftiBytes(MNI2MM.dims, MNI2MM.pixDims, MNI2MM.affine, DT.UINT8, img);
  });
}

/** Tissue classes for a segmentation-style label image: 0 air, 1 CSF, 2 grey, 3 white. */
export function tissueClasses(): Promise<FileRef> {
  return once('tissue.nii', async () => {
    const mni = await mni152Voxels();
    const [nx, ny, nz] = MNI2MM.dims as [number, number, number];
    const img = new Uint8Array(nx * ny * nz);
    for (let k = 0, n = 0; k < nz; k++)
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++, n++) {
          const [x, y, z] = voxToMM(MNI2MM.affine, i, j, k);
          const v = sampleMNI(mni, x, y, z);
          img[n] = v < 30 ? 0 : v < 85 ? 1 : v < 145 ? 2 : 3;
        }
    return niftiBytes(MNI2MM.dims, MNI2MM.pixDims, MNI2MM.affine, DT.UINT8, img);
  });
}

/** The block design of the time series: 1 while the stimulus is on, per volume. */
export const BLOCKS = Array.from({ length: 48 }, (_, t) => (Math.floor(t / 8) % 2 === 1 ? 1 : 0));

/**
 * A 4D fMRI-style run (int16, 4 mm, 48 volumes): grey baseline with noise, and a visual-cortex
 * response that follows BLOCKS with a few seconds' lag.
 */
export function fmriRun(): Promise<FileRef> {
  return once('bold.nii', async () => {
    const mni = await mni152Voxels();
    const dims = [46, 55, 46];
    const affine = [4, 0, 0, -90, 0, 4, 0, -126, 0, 0, 4, -72, 0, 0, 0, 1];
    const [nx, ny, nz] = dims as [number, number, number];
    const nvox = nx * ny * nz;
    const frames = BLOCKS.length;
    const base = new Float32Array(nvox);
    const resp = new Float32Array(nvox);
    for (let k = 0, n = 0; k < nz; k++)
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++, n++) {
          const [x, y, z] = voxToMM(affine, i, j, k);
          base[n] = sampleMNI(mni, x, y, z) * 4;
          resp[n] = base[n]! > 120 ? peakValue(PEAKS.slice(2, 4), x, y, z) * 9 : 0;
        }
    // The haemodynamic response lags the stimulus: a smoothed, delayed copy of BLOCKS.
    const hrf = BLOCKS.map((_, t) => {
      let s = 0;
      for (let d = 0; d < 4; d++) s += BLOCKS[Math.max(0, t - 2 - d)]! / 4;
      return s;
    });
    const rand = seeded(11);
    const img = new Int16Array(nvox * frames);
    for (let t = 0; t < frames; t++)
      for (let n = 0; n < nvox; n++) {
        if (base[n]! <= 0) continue;
        img[t * nvox + n] = Math.round(base[n]! + resp[n]! * hrf[t]! + (rand() - 0.5) * 18);
      }
    return niftiBytes([...dims, frames], [4, 4, 4, 2], affine, DT.INT16, img);
  });
}
