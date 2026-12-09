// opentype-js example: Layers off
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Layers off",
  summary:
    "The drawLayers: false render option makes Font.getPath draw the plain outline of each colour glyph beneath the same text drawn in colour.",
  section: "Layers",
  tags: ["drawLayers","Font.getPath","usePalette","COLR"],
  docs: ["repo/README.md","repo/src/font.mjs","repo/src/glyph.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
