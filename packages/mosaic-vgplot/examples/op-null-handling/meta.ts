// mosaic-vgplot example: NULL: isNull, isDistinct, coalesce, nullif
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "NULL: isNull, isDistinct, coalesce, nullif",
  summary:
    "SQL comparisons with NULL are neither true nor false. isNull, isNotNull, isDistinct and isNotDistinct test NULLs explicitly, and coalesce and nullif replace them or make them.",
  section: "SQL: Expressions & operators",
  tags: ["isNull", "isNotNull", "isDistinct", "isNotDistinct", "neq", "coalesce", "nullif"],
  docs: [
    "repo/docs/api/sql/operators.md",
    "repo/docs/api/sql/expressions.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
