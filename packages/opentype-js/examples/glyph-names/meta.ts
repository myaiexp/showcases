// opentype-js example: Glyph names
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Glyph names',
  summary:
    'Font.nameToGlyph and glyphIndexToName look glyphs up by name (ampersand, Aring, fi) and back, in fonts whose post table keeps names.',
  section: 'Font',
  tags: ['Font.nameToGlyph', 'Font.nameToGlyphIndex', 'Font.glyphIndexToName'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/tables/post.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
