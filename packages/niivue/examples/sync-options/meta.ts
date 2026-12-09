// niivue example: Choose What to Sync
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Choose What to Sync',
  summary:
    'The options of broadcastTo pick what is shared: 2d, 3d, zoomPan, crosshair, sliceType, gamma, cal_min, cal_max and clipPlane. Toggle them and re-broadcast to see each one.',
  section: 'Syncing',
  tags: ['broadcastTo', 'syncOpts', 'zoomPan', 'crosshair', 'sliceType', 'gamma'],
  docs: [
    'repo/packages/docs/docs/syncing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
