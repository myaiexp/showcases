// opentype-js example: Glyph from SVG
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Glyph from SVG",
  summary:
    "An empty Glyph is filled from SVG path data with glyph.fromSVG, using its scale, x, y and flipY options, then drawn like any glyph.",
  section: "Glyph",
  tags: ["Glyph.fromSVG","Path.fromSVG","Glyph.getPath"],
  docs: ["repo/README.md","repo/src/glyph.mjs","repo/src/path.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
