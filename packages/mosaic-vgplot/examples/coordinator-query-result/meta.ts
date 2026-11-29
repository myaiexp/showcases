// mosaic-vgplot example: coordinator.query returns a table
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "coordinator.query returns a table",
  summary:
    "coordinator.query(sql) sends a query to DuckDB and resolves to an Arrow table. The rows here come straight from that promise, re-run as the weight threshold moves.",
  section: "Core: Coordinator & clients",
  tags: ["coordinator.query", "Query", "avg", "count", "where"],
  docs: [
    "repo/docs/api/core/coordinator.md",
    "repo/docs/api/sql/queries.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
