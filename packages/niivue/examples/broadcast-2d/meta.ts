// niivue example: Two Viewers, One Crosshair
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Two Viewers, One Crosshair',
  summary:
    'broadcastTo links viewers: with { \'2d\': true } the crosshair, slices and pan/zoom of one follow the other. Each viewer broadcasts to the other, so you can drive either.',
  section: 'Syncing',
  tags: ['broadcastTo', 'syncOpts', '2d', 'stage.canvases'],
  docs: [
    'repo/packages/docs/docs/syncing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
