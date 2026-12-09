// niivue example: Two Renders, One Camera
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Two Renders, One Camera',
  summary:
    'With { \'3d\': true } the rotation and zoom of a volume render are shared, so two viewers (here with different brightness windows) turn together.',
  section: 'Syncing',
  tags: ['broadcastTo', '3d', 'setRenderAzimuthElevation', 'cal_max'],
  docs: [
    'repo/packages/docs/docs/syncing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
