// mosaic-vgplot example: literal turns JavaScript values into SQL
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "literal turns JavaScript values into SQL",
  summary:
    "A bare string in an operator is a column name, so a string value needs literal(). Strings are quoted, dates become DATE or TIMESTAMP, null and booleans keep their SQL forms.",
  section: "SQL: Expressions & operators",
  tags: ["literal", "column", "eq", "count"],
  docs: [
    "repo/docs/api/sql/expressions.md",
    "repo/docs/api/sql/operators.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
