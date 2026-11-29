// mosaic-vgplot example: SQL expressions as fields
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "SQL expressions as fields",
  summary: "Channels can be SQL: a ratio computed per row and a bucket from a case expression, with count aggregates. The mark builds the SELECT and GROUP BY from them.",
  section: "Marks",
  tags: ["sql", "count", "rectY", "cell", "fill"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/sql/aggregate-functions.md", "repo/docs/api/sql/expressions.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
