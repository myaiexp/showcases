// mosaic-vgplot example: loadObjects makes a table from JavaScript
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "loadObjects makes a table from JavaScript",
  summary:
    "loadObjects inserts an array of plain objects as a table. Here code generates 240 points on a spiral, and a brush over the scatterplot highlights them as DuckDB filters.",
  section: "SQL: Dates & data loading",
  tags: ["loadObjects", "highlight", "intervalXY", "Selection.intersect", "dot"],
  docs: [
    "repo/docs/api/sql/data-loading.md",
    "repo/docs/sql/index.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
