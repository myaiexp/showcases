// charming example: Four kinds of attribute option
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Four kinds of attribute option",
  summary:
    "An option passed to append is a constant, a function of the datum, an array with one value per shape, or a cm.constant that a composite shape receives unchanged. Four rows of the same seven letters each set the fill, radius and colour a different way, with the kind named beside each row.",
  section: "Flow",
  tags: ["flow.append", "constant", "function", "array", "cm.constant", "composite shape"],
  docs: ["repo/docs/flow.md", "repo/docs/shape.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
