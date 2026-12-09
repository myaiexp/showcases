// opentype-js example: Default coordinates
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Default coordinates",
  summary:
    "getDefaultCoordinates, getDefaultInstanceIndex and activateDefaultVariation: set the font to another weight, then snap it back to the default the font's own tables define.",
  section: "Variation",
  tags: ["Font.variation.getDefaultCoordinates","Font.variation.getDefaultInstanceIndex","Font.variation.activateDefaultVariation","Font.variation.get"],
  docs: ["repo/README.md","repo/src/variation.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
