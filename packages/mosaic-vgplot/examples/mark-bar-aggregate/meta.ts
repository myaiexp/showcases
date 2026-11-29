// mosaic-vgplot example: barY with aggregates
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "barY with aggregates",
  summary: "Total gold medals by sport, one barY with a sum aggregate on y. The category on x becomes the GROUP BY and the query runs in DuckDB, sorted by the bar height.",
  section: "Marks",
  tags: ["barY", "barX", "sum", "sort", "limit"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/sql/aggregate-functions.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
