// niivue example: Voxel Values With getValue
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Voxel Values With getValue',
  summary:
    'An NVImage gives you its numbers: getValue reads one voxel and getVolumeData reads a block. This readout uses both at the crosshair.',
  section: 'Loading',
  tags: ['getValue', 'getVolumeData', 'mm2vox', 'frac2vox', 'onLocationChange'],
  docs: ['repo/packages/niivue/src/niivue/index.ts', 'repo/packages/niivue/src/nvimage/index.ts', 'repo/packages/docs/docs/events.mdx'],
  provenance: 'pure',
  added: '2026-12-09',
});
