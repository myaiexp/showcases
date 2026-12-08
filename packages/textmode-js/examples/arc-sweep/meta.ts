// textmode-js example: Arc sweep
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Arc sweep',
  summary:
    'arc(width, height, startAngle, endAngle) draws a slice of an ellipse, in degrees. A wide and a tall arc share the same two angle sliders.',
  section: 'Drawing Shapes',
  tags: ['arc', 'translate', 'push/pop'],
  docs: ['repo/docs/drawing-shapes.md', 'repo/api/textmode.js/classes/Textmodifier/methods/arc.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
