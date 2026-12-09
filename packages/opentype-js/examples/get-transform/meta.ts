// opentype-js example: Transformed glyph
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Transformed glyph",
  summary:
    "variation.getTransform returns a glyph at given axis values; its points and advance width are laid over the default glyph so the weight change is visible point by point.",
  section: "Variation",
  tags: ["Font.variation.getTransform","Glyph.points","Glyph.advanceWidth","gvar"],
  docs: ["repo/README.md","repo/src/variation.mjs","repo/src/variationprocessor.mjs","repo/src/glyph.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
