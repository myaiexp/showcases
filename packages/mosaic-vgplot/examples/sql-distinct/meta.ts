// mosaic-vgplot example: Query: distinct and distinctOn
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Query: distinct and distinctOn",
  summary:
    "distinct removes duplicate rows, and distinctOn keeps the first row for each value of an expression, in orderby order. Compare the heaviest penguin of each species with the plain list of species and islands.",
  section: "SQL: Queries",
  tags: ["Query", "distinct", "distinctOn", "orderby", "desc"],
  docs: [
    "repo/docs/api/sql/queries.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
