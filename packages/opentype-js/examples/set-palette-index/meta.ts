// opentype-js example: Recolour a layer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Recolour a layer",
  summary:
    "Font.layers.setPaletteIndex points one layer of the badge at another colour slot, leaving the other layers and the palette alone.",
  section: "Layers",
  tags: ["Font.layers.setPaletteIndex","Font.layers.get","CPAL"],
  docs: ["repo/README.md","repo/src/layers.mjs","repo/src/palettes.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
