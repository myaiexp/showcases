// opentype-js example: Add a palette
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Add a palette",
  summary:
    "Each press (and each tick in the card) builds a new palette from a hue with Font.palettes.add(colors) and draws the glyphs with it.",
  section: "Palettes",
  tags: ["Font.palettes.add","usePalette","CPAL"],
  docs: ["repo/README.md","repo/src/palettes.mjs","repo/src/tables/cpal.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
