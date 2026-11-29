// mosaic-vgplot example: Generating data with SQL range()
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Generating data with SQL range()",
  summary:
    "No file needed: CREATE TEMP TABLE ... FROM range(400) makes a column of integers inside DuckDB, and expressions over it make a waveform. A Param phase shifts the sine live.",
  section: "SQL: Dates & data loading",
  tags: ["coordinator.exec", "createTable", "sql", "range", "Param.value", "lineY"],
  docs: [
    "repo/docs/api/sql/data-loading.md",
    "repo/docs/api/sql/expressions.md",
    "repo/docs/api/core/coordinator.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
