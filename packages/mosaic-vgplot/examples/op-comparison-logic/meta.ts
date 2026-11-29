// mosaic-vgplot example: and, or, not and the comparisons
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "and, or, not and the comparisons",
  summary:
    "Comparison and logical operators build Boolean expressions, and a Boolean expression can be a colour channel. Each view colours penguins by whether the predicate holds.",
  section: "SQL: Expressions & operators",
  tags: ["and", "or", "not", "gt", "lt", "gte", "lte", "eq", "neq"],
  docs: [
    "repo/docs/api/sql/operators.md",
    "repo/docs/sql/index.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
