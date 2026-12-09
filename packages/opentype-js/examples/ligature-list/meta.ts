// opentype-js example: Ligature lists
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Ligature lists",
  summary:
    "Substitution.getLigatures lists every sequence a font swaps for one glyph: each component run is drawn, then the ligature glyph it becomes, for Fira Sans, Changa and the 108 pairs of Vibur.",
  section: "Substitution",
  tags: ["Font.substitution","Substitution.getLigatures","liga","dlig","rlig"],
  docs: ["repo/README.md","repo/src/substitution.mjs","repo/src/font.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
