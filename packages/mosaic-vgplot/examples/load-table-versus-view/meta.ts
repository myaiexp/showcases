// mosaic-vgplot example: createTable: a table snapshot versus a live view
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "createTable: a table snapshot versus a live view",
  summary:
    "createTable copies a query's rows into a table, while view: true stores the query and re-runs it. Rows appended to the base table show up in the view and not in the table.",
  section: "SQL: Dates & data loading",
  tags: ["createTable", "view", "replace", "temp", "loadObjects", "coordinator.exec", "coordinator.query"],
  docs: [
    "repo/docs/api/sql/data-loading.md",
    "repo/docs/api/core/coordinator.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
