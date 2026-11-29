// mosaic-vgplot example: Param inside a SQL expression
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Param inside a SQL expression",
  summary:
    "A Param interpolated into a sql template becomes part of the query. Moving the slider blends Celsius into Fahrenheit, and the mark asks DuckDB for the new values.",
  section: "Core: Params",
  tags: ["Param.value", "sql", "column", "dot"],
  docs: [
    "repo/docs/core/index.md",
    "repo/docs/api/core/param.md",
    "repo/docs/api/sql/expressions.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
