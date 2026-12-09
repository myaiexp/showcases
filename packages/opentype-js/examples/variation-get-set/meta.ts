// opentype-js example: Set once or per call
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Set once or per call",
  summary:
    "Two lines of the same word: one drawn with a variation option on the call, one following variation.set, with get() read before and after the set.",
  section: "Variation",
  tags: ["Font.variation.set","Font.variation.get","variation","Font.getPath"],
  docs: ["repo/README.md","repo/src/variation.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
