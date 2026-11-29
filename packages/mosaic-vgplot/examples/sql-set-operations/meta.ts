// mosaic-vgplot example: Query: union, intersect, except
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Query: union, intersect, except",
  summary:
    "Query.union, Query.intersect and Query.except combine whole queries. Each combines which islands the penguin species live on.",
  section: "SQL: Queries",
  tags: ["Query", "union", "unionAll", "intersect", "except", "distinct"],
  docs: [
    "repo/docs/api/sql/queries.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
