// mosaic-vgplot example: Moving average window
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Moving average window",
  summary: "A window function inside a channel: avg over a rows frame of k days either side, ordered by date, drawn over the raw daily highs. The smoothing happens in the SQL query; a menu rebuilds the plot with a wider frame.",
  section: "Marks",
  tags: ["lineY", "avg", "orderby", "frameRows", "window"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/sql/window-functions.md", "repo/docs/api/sql/aggregate-functions.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
