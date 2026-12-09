// niivue example: Three Synced Viewers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Three Synced Viewers',
  summary:
    'Pass every other viewer to broadcastTo and each of three viewers (axial, coronal, sagittal here) drives the other two.',
  section: 'Syncing',
  tags: ['broadcastTo', 'stage.canvases', 'SLICE_TYPE'],
  docs: [
    'repo/packages/docs/docs/syncing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
