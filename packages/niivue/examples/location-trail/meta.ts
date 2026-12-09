// niivue example: A Trail From locationChange
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A Trail From locationChange',
  summary:
    'Every crosshair move fires locationChange. This handler converts the crosshair to a voxel and paints it into a drawing, leaving a trail of everywhere you have clicked.',
  section: 'Events',
  tags: ['locationChange', 'createEmptyDrawing', 'drawPt', 'refreshDrawing', 'frac2vox'],
  docs: [
    'repo/packages/docs/docs/events.mdx',
    'repo/packages/docs/docs/drawing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
