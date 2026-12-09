// niivue example: Click to Segment
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Click to Segment',
  summary:
    'With clickToSegment on, one click on a slice paints every connected voxel of similar brightness (a magic wand); options set the 2D limit, bright or dark and the threshold percentage.',
  section: 'Drawing',
  tags: ['clickToSegment', 'clickToSegmentIs2D', 'clickToSegmentAutoIntensity', 'clickToSegmentPercent', 'clickToSegment event'],
  docs: [
    'repo/packages/docs/docs/drawing.mdx',
    'repo/packages/docs/docs/events.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/niivue/drawing/FloodFillTool.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
