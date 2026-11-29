// mosaic-vgplot example: isBetween and isIn
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "isBetween and isIn",
  summary:
    "isBetween tests a closed range, isNotBetween its complement, and isIn tests membership in a list. Each query selects the rows that pass and counts them per species.",
  section: "SQL: Expressions & operators",
  tags: ["isBetween", "isNotBetween", "isIn", "isInDistinct", "and"],
  docs: [
    "repo/docs/api/sql/operators.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
