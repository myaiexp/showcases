// mosaic-vgplot example: Query: with and subqueries
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Query: with and subqueries",
  summary:
    "A subquery passed to from() and a common table expression added with with() solve the same problem two ways. Both list the sports whose athletes are taller than the overall average.",
  section: "SQL: Queries",
  tags: ["Query", "with", "from", "subquery", "avg", "gt"],
  docs: [
    "repo/docs/sql/index.md",
    "repo/docs/api/sql/queries.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
