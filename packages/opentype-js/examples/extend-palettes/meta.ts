// opentype-js example: Extend with new slots
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Extend with new slots",
  summary:
    "Font.palettes.extend(2) adds two colour slots to every palette, fillPalette fills them in, and a layer is pointed at the new slot.",
  section: "Palettes",
  tags: ["Font.palettes.extend","Font.palettes.fillPalette","Font.palettes.setColor","Font.layers.setPaletteIndex"],
  docs: ["repo/README.md","repo/src/palettes.mjs","repo/src/layers.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
