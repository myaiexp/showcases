// textmode-js example: Shape assembly modes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shape assembly modes',
  summary:
    'The same eight wobbling vertices are given to beginShape() with each of the nine assembly modes, from POINTS to QUAD_STRIP. A selector chooses the mode; the card cycles through them.',
  section: 'Drawing Shapes',
  tags: ['beginShape', 'vertex', 'endShape', 'POINTS', 'LINES', 'LINE_STRIP', 'LINE_LOOP', 'TRIANGLES', 'TRIANGLE_STRIP', 'TRIANGLE_FAN', 'QUADS', 'QUAD_STRIP'],
  docs: ['repo/docs/drawing-shapes.md', 'repo/api/textmode.js/classes/Textmodifier/methods/beginShape.md', 'repo/api/textmode.js/classes/Textmodifier/methods/vertex.md', 'repo/api/textmode.js/classes/Textmodifier/methods/endShape.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
