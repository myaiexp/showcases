// textmode-js example: First sketch
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'First sketch',
  summary:
    'The smallest complete textmode.js sketch: textmode.create() makes the canvas and draw() paints a spinning block of \'@\' glyphs every frame. Sizes are in cells, so rect(12, 8) is twelve cells wide.',
  section: 'Sketch Lifecycle',
  tags: ['textmode.create', 'draw', 'background', 'char', 'charColor', 'cellColor', 'rotateZ', 'rect'],
  docs: ['repo/docs/first-sketch.md', 'repo/api/textmode.js/classes/Textmodifier/methods/draw.md', 'repo/api/textmode.js/classes/Textmodifier/methods/rect.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
