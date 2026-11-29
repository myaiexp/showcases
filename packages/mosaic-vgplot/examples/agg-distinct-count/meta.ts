// mosaic-vgplot example: Aggregates: counting distinct values
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Aggregates: counting distinct values",
  summary:
    "count(expression).distinct() counts different values, not rows. The chart ranks sports by how many nations send athletes to them.",
  section: "SQL: Aggregates",
  tags: ["count", "AggregateNode.distinct", "groupby", "orderby", "barX"],
  docs: [
    "repo/docs/api/sql/aggregate-functions.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
