// mosaic-vgplot example: cond: a CASE expression with a Param
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "cond: a CASE expression with a Param",
  summary:
    "cond(test, then, else) is SQL's CASE, and nesting it makes size classes. Its threshold is a Param, so moving the slider reclassifies every penguin in the colour channel.",
  section: "SQL: Expressions & operators",
  tags: ["cond", "gt", "literal", "Param.value", "dot"],
  docs: [
    "repo/docs/api/sql/operators.md",
    "repo/docs/api/sql/expressions.md",
    "repo/docs/api/core/param.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
