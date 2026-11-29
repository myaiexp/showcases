// mosaic-vgplot example: Query: pivot
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Query: pivot",
  summary:
    "Query.pivot builds DuckDB's simplified PIVOT: on() picks the column that becomes the new columns, in() lists them, using() fills the cells and groupby() keeps the rows.",
  section: "SQL: Queries",
  tags: ["Query.pivot", "on", "in", "using", "groupby", "count", "avg"],
  docs: [
    "repo/docs/sql/index.md",
    "repo/docs/api/sql/queries.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
