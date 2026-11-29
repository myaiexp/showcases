// mosaic-vgplot example: Query: where and having
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Query: where and having",
  summary:
    "where filters rows before they are grouped and having filters the groups afterwards. The three queries make the difference visible in the generated SQL and its result.",
  section: "SQL: Queries",
  tags: ["Query", "where", "having", "groupby", "and", "gt", "count"],
  docs: [
    "repo/docs/sql/index.md",
    "repo/docs/api/sql/queries.md",
    "repo/docs/api/sql/operators.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
