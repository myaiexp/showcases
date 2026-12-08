// textmode-js example: postDraw callback
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'postDraw callback',
  summary:
    'A noise field is drawn in draw(), and postDraw() runs once the frame has been drawn and resolved. The caption uses it to report how long draw() took.',
  section: 'Sketch Lifecycle',
  tags: ['postDraw', 'draw', 'noise'],
  docs: ['repo/api/textmode.js/classes/Textmodifier/methods/postDraw.md', 'repo/api/textmode.js/classes/Textmodifier/methods/draw.md', 'repo/api/textmode.js/classes/Textmodifier/methods/noise.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
