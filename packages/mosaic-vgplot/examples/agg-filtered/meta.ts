// mosaic-vgplot example: Aggregates: filtered with where
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Aggregates: filtered with where",
  summary:
    "An aggregate's where() restricts which rows it sees, so one query can count several subsets side by side. The chart shows the female share of each species.",
  section: "SQL: Aggregates",
  tags: ["AggregateNode.where", "count", "avg", "div", "eq", "gt"],
  docs: [
    "repo/docs/api/sql/aggregate-functions.md",
    "repo/docs/api/sql/operators.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
