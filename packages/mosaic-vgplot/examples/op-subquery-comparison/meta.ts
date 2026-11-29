// mosaic-vgplot example: compareAny and compareAll
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "compareAny and compareAll",
  summary:
    "compareAll and compareAny compare a value with every row of a subquery. Penguins heavier than all Chinstraps are far fewer than those heavier than at least one.",
  section: "SQL: Expressions & operators",
  tags: ["compareAny", "compareAll", "Query", "count", "subquery"],
  docs: [
    "repo/docs/api/sql/operators.md",
    "repo/docs/api/sql/queries.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
