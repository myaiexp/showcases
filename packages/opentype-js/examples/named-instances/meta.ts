// opentype-js example: Named instances
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Named instances",
  summary:
    "The fvar named instances of Changa Variable, each word drawn by selecting the instance with variation.set(index) and reading it back with getInstance.",
  section: "Variation",
  tags: ["Font.variation.set","Font.variation.getInstance","fvar","Font.getPath"],
  docs: ["repo/README.md","repo/src/variation.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
