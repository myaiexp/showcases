// The docs' MNI152 scan and helpers that write generated data as NiiVue files
import { NVImage } from '@niivue/niivue';
import mni152Url from '../docs/repo/mni152.nii.gz?url';

/**
 * The MNI152 T1 template the docs load in every snippet, served by the app (nothing leaves the site).
 * NiiVue picks the format from the url's ending, and the build hashes the file to
 * `mni152.nii-<hash>.gz`, so the url carries the real name as a fragment, which fetch ignores.
 */
export const MNI152 = `${mni152Url}#mni152.nii.gz`;

/** A file made in code: a blob: url plus a name whose extension tells NiiVue the format. */
export interface FileRef {
  url: string;
  name: string;
}

/** NIfTI datatype codes (nifti1.h), the numbers `createNiftiArray` takes. */
export const DT = { UINT8: 2, INT16: 4, FLOAT32: 16, RGB24: 128 } as const;

/** The standard 2 mm MNI grid most statistical maps are written on: 91 × 109 × 91 voxels. */
export const MNI2MM = {
  dims: [91, 109, 91],
  pixDims: [2, 2, 2],
  affine: [2, 0, 0, -90, 0, 2, 0, -126, 0, 0, 2, -72, 0, 0, 0, 1],
};

/** Millimetre position of voxel (i, j, k) on a grid with a diagonal affine. */
export function voxToMM(affine: number[], i: number, j: number, k: number): [number, number, number] {
  return [affine[0]! * i + affine[3]!, affine[5]! * j + affine[7]!, affine[10]! * k + affine[11]!];
}

// Generated files are made once per page and shared by every example that loads them, the
// way a fetched dataset would sit in the browser cache. Their blob: urls live as long as the page.
const files = new Map<string, Promise<FileRef>>();

/** Makes the file called `name` once per page and returns its blob: url and name. */
export function once(name: string, make: () => BlobPart | Promise<BlobPart>): Promise<FileRef> {
  let file = files.get(name);
  if (!file) {
    file = Promise.resolve(make()).then((part) => ({ url: URL.createObjectURL(new Blob([part])), name }));
    files.set(name, file);
  }
  return file;
}

/** The bytes of a NIfTI file holding `img`, written by NiiVue's own NIfTI writer. */
export function niftiBytes(
  dims: number[],
  pixDims: number[],
  affine: number[],
  datatype: number,
  img: Uint8Array | Int16Array | Float32Array,
): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(img.buffer, img.byteOffset, img.byteLength);
  // The writer types its datatype as an enum the package does not export at run time.
  const out = NVImage.createNiftiArray(dims, pixDims, affine, datatype as never, bytes);
  return new Uint8Array(out);
}

/** A small seeded random generator (mulberry32), so generated data looks the same on every visit. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let mni: Promise<NVImage> | null = null;
/** The MNI152 voxels, decoded once per page, for generators that follow the brain's outline. */
export function mni152Voxels(): Promise<NVImage> {
  mni ??= NVImage.loadFromUrl({ url: MNI152 });
  return mni;
}

/** Samples MNI152 at a millimetre position (nearest voxel; 0 outside the volume). */
export function sampleMNI(img: NVImage, x: number, y: number, z: number): number {
  const hdr = img.hdr!;
  const a = hdr.affine;
  const i = Math.round((x - a[0]![3]!) / a[0]![0]!);
  const j = Math.round((y - a[1]![3]!) / a[1]![1]!);
  const k = Math.round((z - a[2]![3]!) / a[2]![2]!);
  const [nx, ny, nz] = [hdr.dims[1]!, hdr.dims[2]!, hdr.dims[3]!];
  if (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz) return 0;
  return img.img![i + nx * (j + ny * k)]!;
}
