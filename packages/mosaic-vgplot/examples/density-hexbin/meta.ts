// mosaic-vgplot example: hexbin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "hexbin",
  summary: "Athletes binned into hexagons by height and weight, counted in DuckDB. binWidth, the hexagon width in pixels, is a slider, and each change reruns the grouped query.",
  section: "Density marks",
  tags: ["hexbin", "binWidth", "count", "fill", "slider"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/sql/aggregate-functions.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
