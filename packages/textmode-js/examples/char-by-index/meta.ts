// textmode-js example: Characters by string and by index
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Characters by string and by index',
  summary:
    'The left half of the grid draws glyphs by numeric index, walking through the font atlas; the right half draws one-character strings. char() with no argument returns the current glyph.',
  section: 'Characters and Colors',
  tags: ['char', 't.font', 'characters'],
  docs: ['repo/docs/characters-and-colors.md', 'repo/api/textmode.js/classes/Textmodifier/methods/char.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
