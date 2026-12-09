// niivue example: Conform to a New Grid
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Conform to a New Grid',
  summary:
    'conform reslices an image onto a regular grid (256 cubed 1 mm voxels by default, any shape and voxel size on request) with nearest-neighbour or linear interpolation. Here the template is resampled to coarse 6 mm voxels.',
  section: 'Image Processing',
  tags: ['conform', 'targetShape', 'targetVoxelSize', 'isLinear', 'addVolume'],
  docs: [
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/niivue/processing/ImageProcessing.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
