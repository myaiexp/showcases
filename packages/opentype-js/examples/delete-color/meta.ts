// opentype-js example: Delete a colour slot
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Delete a colour slot",
  summary:
    "Font.palettes.deleteColor(colorIndex, replacementIndex) removes a colour from every palette and re-points the glyph layers that used it.",
  section: "Palettes",
  tags: ["Font.palettes.deleteColor","Font.layers.get","CPAL","COLR"],
  docs: ["repo/README.md","repo/src/palettes.mjs","repo/src/layers.mjs","repo/src/tables/cpal.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
