// textmode-js example: Closed custom shape
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Closed custom shape',
  summary:
    'A star outline built from vertex() calls in a LINE_STRIP. endShape(\'close\') joins the last vertex back to the first; without it the outline stays open.',
  section: 'Drawing Shapes',
  tags: ['beginShape', 'vertex', 'endShape', 'LINE_STRIP', 'rotateZ'],
  docs: ['repo/docs/drawing-shapes.md', 'repo/api/textmode.js/classes/Textmodifier/methods/beginShape.md', 'repo/api/textmode.js/classes/Textmodifier/methods/vertex.md', 'repo/api/textmode.js/classes/Textmodifier/methods/endShape.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
