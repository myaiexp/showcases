// niivue example: Undo
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Undo',
  summary:
    'Every stroke is saved as an undo step; drawUndo walks back through them (up to maxDrawUndoBitmaps) and drawAddUndoBitmap records a step for edits made in code.',
  section: 'Drawing',
  tags: ['drawUndo', 'drawAddUndoBitmap', 'maxDrawUndoBitmaps', 'drawLine'],
  docs: [
    'repo/packages/docs/docs/drawing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
