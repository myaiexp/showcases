// niivue example: Drawing Opacity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Drawing Opacity',
  summary:
    'setDrawOpacity fades the drawing layer between invisible and solid, and drawRimOpacity keeps the edge of each region visible.',
  section: 'Drawing',
  tags: ['setDrawOpacity', 'drawRimOpacity', 'drawEllipseMask'],
  docs: [
    'repo/packages/docs/docs/drawing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/niivue/drawing/ShapeTool.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
