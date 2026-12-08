// textmode-js example: Resizing the canvas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Resizing the canvas',
  summary:
    'resizeCanvas() changes the canvas in logical pixels and the grid recomputes in cells, which a frame drawn along the grid\'s edge makes visible. Sliders (or a timer in the card) step the size; windowResized() is the hook for browser-driven resizing.',
  section: 'Sketch Lifecycle',
  tags: ['resizeCanvas', 'windowResized', 't.width', 't.height', 't.grid'],
  docs: ['repo/docs/sketch-lifecycle.md', 'repo/api/textmode.js/classes/Textmodifier/methods/resizeCanvas.md', 'repo/api/textmode.js/classes/Textmodifier/methods/windowResized.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
