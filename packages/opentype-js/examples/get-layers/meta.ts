// opentype-js example: Layers pulled apart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Layers pulled apart",
  summary:
    "Glyph.getLayers lists a colour glyph's layers, and each one is drawn on its own, spread apart in an exploded view and then closed back into the glyph.",
  section: "Layers",
  tags: ["Glyph.getLayers","Font.layers.get","Glyph.getPath","Font.palettes.getColor"],
  docs: ["repo/README.md","repo/src/layers.mjs","repo/src/glyph.mjs","repo/src/palettes.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
