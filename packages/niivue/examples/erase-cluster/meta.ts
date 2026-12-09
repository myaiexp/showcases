// niivue example: Erase a Whole Cluster
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Erase a Whole Cluster',
  summary:
    'Pen value -0 turns a click into a cluster eraser: it removes the entire connected region of drawing under the click and leaves other regions alone.',
  section: 'Drawing',
  tags: ['setPenValue(-0)', 'drawFloodFill', 'isGrowClusterTool'],
  docs: [
    'repo/packages/docs/docs/drawing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
