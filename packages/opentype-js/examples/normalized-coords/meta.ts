// opentype-js example: Normalized coordinates
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Normalized coordinates",
  summary:
    "variation.process.getNormalizedCoords maps a user weight to the -1..1 value the font tables work in, plotted as a curve bent by the avar table against a straight line.",
  section: "Variation",
  tags: ["Font.variation.process.getNormalizedCoords","avar","fvar","variation"],
  docs: ["repo/README.md","repo/src/variation.mjs","repo/src/variationprocessor.mjs","repo/src/tables/avar.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
