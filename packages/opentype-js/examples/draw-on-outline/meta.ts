// opentype-js example: Draw on the outline
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Draw on the outline',
  summary:
    'An outline revealed by drawing the first n commands of a getPath result as a stroke, then filled once complete.',
  section: 'Path Commands',
  tags: ['Path.commands', 'Path.stroke', 'Path.draw', 'Font.getPath'],
  docs: ['repo/README.md', 'repo/src/path.mjs', 'repo/src/font.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
