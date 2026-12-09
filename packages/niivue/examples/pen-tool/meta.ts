// niivue example: Draw With the Pen
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Draw With the Pen',
  summary:
    'Turn on the drawing layer with setDrawingEnabled, pick a colour with setPenValue and paint on the slices. In code, drawPenLine strokes voxels and refreshDrawing shows them.',
  section: 'Drawing',
  tags: ['setDrawingEnabled', 'setPenValue', 'drawPenLine', 'refreshDrawing', 'penSize'],
  docs: [
    'repo/packages/docs/docs/drawing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/niivue/drawing/PenTool.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
