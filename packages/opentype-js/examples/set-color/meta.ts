// opentype-js example: Recolour one entry
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Recolour one entry",
  summary:
    "One slot of the first palette is rewritten with Font.palettes.setColor, so every glyph layer using that colour changes at once; the card cycles hues.",
  section: "Palettes",
  tags: ["Font.palettes.setColor","CPAL","usePalette"],
  docs: ["repo/README.md","repo/src/palettes.mjs","repo/src/tables/cpal.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
