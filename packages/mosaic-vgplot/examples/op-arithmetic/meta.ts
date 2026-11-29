// mosaic-vgplot example: Arithmetic operators
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Arithmetic operators",
  summary:
    "add, sub, mul, div, idiv, mod and pow build arithmetic expressions from columns and numbers, and nullif keeps a division from failing on zero.",
  section: "SQL: Expressions & operators",
  tags: ["add", "sub", "mul", "div", "idiv", "mod", "pow", "nullif"],
  docs: [
    "repo/docs/api/sql/operators.md",
    "repo/docs/api/sql/expressions.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
