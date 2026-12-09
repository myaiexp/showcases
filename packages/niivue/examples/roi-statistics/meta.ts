// niivue example: Statistics of a Region
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Statistics of a Region',
  summary:
    'getDescriptives({ roiIsMask: true, startVox, endVox }) measures the voxels inside a rectangle on one slice: count, volume, mean and spread. Here the box is drawn on the scan as it changes.',
  section: 'Image Processing',
  tags: ['getDescriptives', 'roiIsMask', 'startVox', 'endVox', 'Descriptive'],
  docs: [
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/niivue/descriptives.ts',
    'repo/packages/niivue/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
