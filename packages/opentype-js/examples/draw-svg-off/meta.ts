// opentype-js example: SVG off
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "SVG off",
  summary:
    "drawSVG: false makes Font.getPath ignore the SVG table and draw the CFF outlines underneath, shown below the same hands drawn as SVG colour glyphs.",
  section: "SVG Glyphs",
  tags: ["drawSVG","Font.getPath","svgImages","CFF"],
  docs: ["repo/README.md","repo/src/font.mjs","repo/src/svgimages.mjs","repo/src/glyph.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
