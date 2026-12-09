// niivue example: Filled Pen
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Filled Pen',
  summary:
    'setPenValue(value, true) makes the pen fill the shape you outline when you let go. Here each outline is handed to drawPenFilled as a list of voxel points.',
  section: 'Drawing',
  tags: ['setPenValue', 'isFilledPen', 'drawPenFilled', 'drawPenFillPts', 'drawFillOverwrites'],
  docs: [
    'repo/packages/docs/docs/drawing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/niivue/drawing/PenTool.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
