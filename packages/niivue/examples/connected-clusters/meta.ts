// niivue example: Connected Clusters
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Connected Clusters',
  summary:
    'createConnectedLabelImage labels each separate blob of a binary image with its own number. The connectivity (6, 18 or 26 neighbours) decides which touching voxels belong together.',
  section: 'Image Processing',
  tags: ['createConnectedLabelImage', 'bwlabel', 'cloneVolume', 'addVolume'],
  docs: [
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/niivue/processing/ImageProcessing.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
