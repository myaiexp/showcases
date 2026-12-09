// opentype-js example: Glyph to SVG
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Glyph to SVG",
  summary:
    "One glyph exported with Glyph.toDOMElement into an svg, with the toPathData and toSVG strings it produces printed in the panel.",
  section: "Glyph",
  tags: ["Glyph.toPathData","Glyph.toSVG","Glyph.toDOMElement","Path.toPathData"],
  docs: ["repo/README.md","repo/src/glyph.mjs","repo/src/path.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
