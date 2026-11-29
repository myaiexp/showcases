// mosaic-vgplot example: Stacked areaY
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stacked areaY",
  summary: "Seattle weather types stacked by month of the year (four years pooled; dateMonth maps every year onto one). The group-by is implicit: a month expression and a category with a count aggregate make the SQL, and the area mark stacks it.",
  section: "Marks",
  tags: ["areaY", "count", "dateMonth", "fill", "stack"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/sql/date-functions.md", "repo/docs/api/sql/aggregate-functions.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
