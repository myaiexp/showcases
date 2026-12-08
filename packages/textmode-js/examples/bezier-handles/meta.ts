// textmode-js example: Bezier handles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bezier handles',
  summary:
    'bezierCurve() takes a start point, two control points and an end point. The mouse position is the first control point and its mirror is the second, joined to the ends by guide lines.',
  section: 'Drawing Shapes',
  tags: ['bezierCurve', 'line', 'lineWeight', 't.mouse'],
  docs: ['repo/docs/drawing-shapes.md', 'repo/api/textmode.js/classes/Textmodifier/methods/bezierCurve.md', 'repo/api/textmode.js/classes/Textmodifier/methods/lineWeight.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
