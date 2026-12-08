// textmode-js example: Manual redraw with noLoop
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Manual redraw with noLoop',
  summary:
    'noLoop() pauses the automatic draw loop, and each click calls redraw() to render exactly one new scatter of glyphs. Buttons add redraw(5) and a loop toggle that calls loop() and noLoop(); the caption shows isLooping().',
  section: 'Sketch Lifecycle',
  tags: ['noLoop', 'loop', 'redraw', 'isLooping', 'mousePressed'],
  docs: ['repo/docs/sketch-lifecycle.md', 'repo/api/textmode.js/classes/Textmodifier/methods/noLoop.md', 'repo/api/textmode.js/classes/Textmodifier/methods/loop.md', 'repo/api/textmode.js/classes/Textmodifier/methods/redraw.md', 'repo/api/textmode.js/classes/Textmodifier/methods/isLooping.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
