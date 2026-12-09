// niivue example: Binarize Into a Mask
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Binarize Into a Mask',
  summary:
    'binarize(volume) sets every non-zero voxel to 1. On a clone of an atlas (cloneVolume) it gives a mask of the whole brain, which is added as an overlay with addVolume.',
  section: 'Image Processing',
  tags: ['binarize', 'cloneVolume', 'addVolume'],
  docs: [
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/niivue/processing/ImageProcessing.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
