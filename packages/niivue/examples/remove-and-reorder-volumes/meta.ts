// niivue example: Remove and Reorder Volumes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Remove and Reorder Volumes',
  summary:
    'removeVolume drops a layer, and moveVolumeUp, moveVolumeDown and moveVolumeToTop change the stacking order. The volume at the bottom of the list is the background.',
  section: 'Loading',
  tags: ['removeVolume', 'moveVolumeUp', 'moveVolumeDown', 'moveVolumeToTop', 'volumes'],
  docs: ['repo/packages/docs/docs/loading.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
