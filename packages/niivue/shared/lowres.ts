// MNI152 resampled to 2 mm, so cards that update repeatedly stay quick
import { DT, MNI2MM, mni152Voxels, niftiBytes, once, sampleMNI, voxToMM, type FileRef } from './data.ts';

/** The MNI152 template on the 2 mm MNI grid (91 × 109 × 91, int16), made once per page. */
export function mniLowRes(): Promise<FileRef> {
  return once('mni152-2mm.nii', async () => {
    const mni = await mni152Voxels();
    const [nx, ny, nz] = MNI2MM.dims as [number, number, number];
    const img = new Int16Array(nx * ny * nz);
    for (let k = 0, n = 0; k < nz; k++)
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++, n++) {
          const [x, y, z] = voxToMM(MNI2MM.affine, i, j, k);
          img[n] = sampleMNI(mni, x, y, z);
        }
    return niftiBytes(MNI2MM.dims, MNI2MM.pixDims, MNI2MM.affine, DT.INT16, img);
  });
}
