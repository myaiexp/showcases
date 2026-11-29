// mosaic-vgplot example: Query: select and groupby
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Query: select and groupby",
  summary:
    "Query.from().select().groupby() builds a SELECT that groups rows and aggregates them. Switch between three queries to see the SQL the builder generates next to the table DuckDB returns.",
  section: "SQL: Queries",
  tags: ["Query", "select", "from", "groupby", "orderby", "count", "avg", "max"],
  docs: [
    "repo/docs/sql/index.md",
    "repo/docs/api/sql/queries.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
