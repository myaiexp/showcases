// mosaic-vgplot example: cell grid
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "cell grid",
  summary: "Average daily high in Seattle for every month of every year as a grid of cells. cell takes two ordinal channels and an aggregate fill, so DuckDB does the averaging per square.",
  section: "Marks",
  tags: ["cell", "avg", "fill", "dateMonth", "colorScheme"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/sql/aggregate-functions.md", "repo/docs/api/sql/date-functions.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
