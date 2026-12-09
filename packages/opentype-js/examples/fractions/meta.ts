// opentype-js example: Fractions by hand
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Fractions by hand",
  summary:
    "Roboto's numr, dnom and frac singles applied by hand turn 1/2 and 3/4 into stacked-looking fractions, drawn under the plain text.",
  section: "Substitution",
  tags: ["Substitution.getSingle","frac","numr","dnom","Font.glyphs"],
  docs: ["repo/README.md","repo/src/substitution.mjs","repo/src/font.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
