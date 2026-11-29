// mosaic-vgplot example: Aggregates: stringAgg and arrayAgg
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Aggregates: stringAgg and arrayAgg",
  summary:
    "stringAgg joins values into one string and arrayAgg collects them into a list. With distinct(), each island's species appear once.",
  section: "SQL: Aggregates",
  tags: ["stringAgg", "arrayAgg", "distinct", "first", "last"],
  docs: [
    "repo/docs/api/sql/aggregate-functions.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
