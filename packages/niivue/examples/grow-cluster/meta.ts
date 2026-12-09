// niivue example: Grow a Cluster by Brightness
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Grow a Cluster by Brightness',
  summary:
    'Pen value Infinity (or -Infinity) turns a click on an existing drawing into a grow tool: the region expands into neighbouring voxels as bright (or as dark) as its own mean.',
  section: 'Drawing',
  tags: ['setPenValue(Infinity)', 'drawFloodFill', 'floodFillNeighbors'],
  docs: [
    'repo/packages/docs/docs/drawing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/niivue/drawing/FloodFillTool.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
