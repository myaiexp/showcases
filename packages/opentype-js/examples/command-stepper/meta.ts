// opentype-js example: Command stepper
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Command stepper',
  summary:
    'A glyph’s raw path commands played one by one (M, L, C, Q, Z): the outline grows segment by segment while the current command is listed beside it.',
  section: 'Path Commands',
  tags: ['Path.commands', 'Glyph.path', 'M L C Q Z'],
  docs: ['repo/README.md', 'repo/src/path.mjs', 'repo/src/glyph.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
