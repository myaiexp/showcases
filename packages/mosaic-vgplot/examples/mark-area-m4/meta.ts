// mosaic-vgplot example: areaY with M4
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "areaY with M4",
  summary: "Fifty thousand random-walk samples as an area. M4 optimization asks DuckDB for only the extremes in each pixel column, so the plot stays crisp however wide it gets.",
  section: "Marks",
  tags: ["areaY", "M4", "optimize", "loadParquet"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/vgplot/index.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
