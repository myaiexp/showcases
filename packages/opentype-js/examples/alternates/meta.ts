// opentype-js example: Alternates of a letter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Alternates of a letter",
  summary:
    "getFeature('aalt') of Source Sans Pro lists every alternate a letter has; the chosen letter is drawn with each alternate beside it.",
  section: "Substitution",
  tags: ["Substitution.getFeature","Substitution.getAlternates","aalt","Font.glyphs"],
  docs: ["repo/README.md","repo/src/substitution.mjs","repo/src/font.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
