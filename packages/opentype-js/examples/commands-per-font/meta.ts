// opentype-js example: Commands per font
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Commands per font',
  summary:
    'The count of each path command type for the same word in several fonts, as stacked bars: CFF fonts lean on C, TrueType fonts on Q.',
  section: 'Path Commands',
  tags: ['Path.commands', 'Glyph.path', 'Font.stringToGlyphs'],
  docs: ['repo/README.md', 'repo/src/path.mjs', 'repo/src/glyph.mjs', 'repo/src/font.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
