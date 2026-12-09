// niivue example: Remove Haze
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Remove Haze',
  summary:
    'removeHaze(level, volIndex) zeroes the dim voxels of the air around a head, using Otsu thresholds; level 1 to 5 keeps progressively more. It edits the voxel data in place, so the example reloads the volume for each try.',
  section: 'Image Processing',
  tags: ['removeHaze', 'findOtsu', 'loadVolumes'],
  docs: [
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/niivue/processing/ImageProcessing.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
