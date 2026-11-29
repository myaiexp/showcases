// mosaic-vgplot example: List operators: listContains, listHasAny, listHasAll
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "List operators: listContains, listHasAny, listHasAll",
  summary:
    "arrayAgg builds a list of species per island, then listContains, listHasAny and listHasAll test it, and subscript and slice pick elements out of it.",
  section: "SQL: Expressions & operators",
  tags: ["arrayAgg", "listContains", "listHasAny", "listHasAll", "subscript", "slice"],
  docs: [
    "repo/docs/api/sql/operators.md",
    "repo/docs/api/sql/aggregate-functions.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
