// mosaic-vgplot example: Median per group
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Median per group",
  summary: "Median body mass for each penguin species and island. barY takes any aggregate on y: avg, median, max. Switch the aggregate in the menu and DuckDB reruns the grouped query.",
  section: "Marks",
  tags: ["barY", "median", "avg", "max", "min", "menu", "Param"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/sql/aggregate-functions.md", "repo/docs/api/inputs/menu.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
