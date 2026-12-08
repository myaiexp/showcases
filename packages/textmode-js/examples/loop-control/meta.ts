// textmode-js example: Loop control
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Loop control',
  summary:
    'noLoop() and loop() pause and resume the draw loop, while redraw() and redraw(10) render single frames on demand. The caption shows frameCount and isLooping().',
  section: 'Animation and Timing',
  tags: ['noLoop', 'loop', 'redraw', 'isLooping'],
  docs: ['repo/docs/animation-and-timing.md', 'repo/api/textmode.js/classes/Textmodifier/methods/noLoop.md', 'repo/api/textmode.js/classes/Textmodifier/methods/loop.md', 'repo/api/textmode.js/classes/Textmodifier/methods/redraw.md', 'repo/api/textmode.js/classes/Textmodifier/methods/isLooping.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
