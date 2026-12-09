// niivue example: One-Way Sync
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'One-Way Sync',
  summary:
    'broadcastTo only goes one way unless the receiver broadcasts back: the right viewer follows the left, but moving the right one does not move the left.',
  section: 'Syncing',
  tags: ['broadcastTo', 'otherNV'],
  docs: [
    'repo/packages/docs/docs/syncing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
