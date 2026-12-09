// opentype-js example: Use a palette
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Use a palette",
  summary:
    "The same four colour glyphs redrawn with each of the font's three CPAL palettes, chosen with the usePalette render option of Font.getPath.",
  section: "Palettes",
  tags: ["usePalette","Font.getPath","Font.palettes","CPAL","COLR"],
  docs: ["repo/README.md","repo/src/font.mjs","repo/src/palettes.mjs","repo/src/glyph.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
