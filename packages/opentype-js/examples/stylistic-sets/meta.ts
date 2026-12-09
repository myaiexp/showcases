// opentype-js example: Stylistic sets
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stylistic sets",
  summary:
    "Roboto's ss01 to ss07 swap a few glyphs each; the alphabet is drawn through each set's getFeature table, with the swapped glyphs lit.",
  section: "Substitution",
  tags: ["Substitution.getFeature","ss01","Font.glyphs","Font.charToGlyphIndex"],
  docs: ["repo/README.md","repo/src/substitution.mjs","repo/src/font.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
