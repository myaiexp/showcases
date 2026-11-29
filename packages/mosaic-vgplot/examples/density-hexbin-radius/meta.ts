// mosaic-vgplot example: hexbin sized by count
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "hexbin sized by count",
  summary: "Hexagons whose radius, not colour, carries the count. The aggregate goes on r, so each cell draws a hexagon scaled to how many earthquakes fall in it.",
  section: "Density marks",
  tags: ["hexbin", "r", "count", "rRange", "hexgrid"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/sql/aggregate-functions.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
