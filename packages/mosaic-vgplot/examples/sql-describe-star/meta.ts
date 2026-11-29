// mosaic-vgplot example: Query: describe, star and columns
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Query: describe, star and columns",
  summary:
    "Query.describe lists a query's columns and types, star() selects every column with EXCLUDE, REPLACE and RENAME modifiers, and columns() picks columns by pattern.",
  section: "SQL: Queries",
  tags: ["Query.describe", "star", "columns", "all", "groupby"],
  docs: [
    "repo/docs/api/sql/queries.md",
    "repo/docs/api/sql/expressions.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
