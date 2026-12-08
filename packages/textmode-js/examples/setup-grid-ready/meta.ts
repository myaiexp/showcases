// textmode-js example: Setup after the grid exists
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Setup after the grid exists',
  summary:
    'A starfield whose stars are placed in an async setup() callback, which runs only once the renderer, grid and font are ready. The caption reports the grid size and glyph count that setup() could read; draw() then just twinkles the stored stars.',
  section: 'Sketch Lifecycle',
  tags: ['setup', 't.grid', 't.font', 'random', 'seed'],
  docs: ['repo/docs/sketch-lifecycle.md', 'repo/api/textmode.js/classes/Textmodifier/methods/setup.md', 'repo/api/textmode.js/classes/Textmodifier/methods/random.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
