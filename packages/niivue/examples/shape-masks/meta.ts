// niivue example: Rectangle and Ellipse Tools
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Rectangle and Ellipse Tools',
  summary:
    'Set penType to RECTANGLE or ELLIPSE and a drag draws a filled box or ellipsoid between its corners. In code, drawRectangleMask and drawEllipseMask take the two corner voxels.',
  section: 'Drawing',
  tags: ['penType', 'PEN_TYPE', 'drawRectangleMask', 'drawEllipseMask'],
  docs: [
    'repo/packages/docs/docs/drawing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/niivue/drawing/ShapeTool.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
