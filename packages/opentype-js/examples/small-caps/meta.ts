// opentype-js example: Small caps by hand
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Small caps by hand",
  summary:
    "Roboto's smcp (or c2sc) single substitutions applied to a string by hand: each character's glyph id is looked up in getSingle and the replacement glyph drawn.",
  section: "Substitution",
  tags: ["Substitution.getSingle","smcp","c2sc","Font.charToGlyphIndex"],
  docs: ["repo/README.md","repo/src/substitution.mjs","repo/src/font.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
