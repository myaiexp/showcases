// opentype-js example: SVG glyph
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "SVG glyph",
  summary:
    "An SVG colour glyph: font.svgImages.getAsync decodes the glyph's embedded SVG, and only once it resolves does Glyph.draw paint the hand, here pulsing in size.",
  section: "SVG Glyphs",
  tags: ["Font.svgImages.getAsync","SVGImage","Glyph.draw","drawSVG"],
  docs: ["repo/README.md","repo/src/svgimages.mjs","repo/src/glyph.mjs","repo/src/tables/svg.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
