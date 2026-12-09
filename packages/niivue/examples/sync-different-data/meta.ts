// niivue example: Synced Viewers, Different Data
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Synced Viewers, Different Data',
  summary:
    'Viewers can show different images as long as they share a space: one shows the anatomy alone, the other the same anatomy with a statistical overlay on top.',
  section: 'Syncing',
  tags: ['broadcastTo', 'loadVolumes', 'colormap', 'opacity'],
  docs: [
    'repo/packages/docs/docs/syncing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
