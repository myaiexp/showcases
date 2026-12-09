// opentype-js example: Delete a palette
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Delete a palette",
  summary:
    "Font.palettes.delete(paletteIndex) removes one CPAL palette; the remaining ones close ranks and each column redraws with its own usePalette.",
  section: "Palettes",
  tags: ["Font.palettes.delete","usePalette","CPAL"],
  docs: ["repo/README.md","repo/src/palettes.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
