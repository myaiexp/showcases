// opentype-js example: Font.getPaths
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Font.getPaths',
  summary:
    'Font.getPaths returns one Path per glyph instead of one for the text: each letter is coloured and bobbed on its own.',
  section: 'Font',
  tags: ['Font.getPaths', 'Path.draw', 'Path.fill'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/path.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
