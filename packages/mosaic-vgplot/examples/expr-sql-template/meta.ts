// mosaic-vgplot example: sql template, collectColumns and collectParams
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "sql template, collectColumns and collectParams",
  summary:
    "The sql template tag builds an expression from text, columns and Params. collectColumns and collectParams read back what an expression depends on, shown beside the live SQL.",
  section: "SQL: Expressions & operators",
  tags: ["sql", "column", "Param.value", "collectColumns", "collectParams", "dot"],
  docs: [
    "repo/docs/sql/index.md",
    "repo/docs/api/sql/expressions.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
