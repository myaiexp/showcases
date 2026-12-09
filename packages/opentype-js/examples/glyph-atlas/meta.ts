// opentype-js example: Glyph atlas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Glyph atlas",
  summary:
    "Every glyph of a font in a grid, in glyph-index order, scrolling past; the full view lets you switch fonts.",
  section: "Glyph",
  tags: ["Glyph.getPath","Font.glyphs","Font.numGlyphs","GlyphSet"],
  docs: ["repo/README.md","repo/src/glyph.mjs","repo/src/font.mjs","repo/src/glyphset.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
