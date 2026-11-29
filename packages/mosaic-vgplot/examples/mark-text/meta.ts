// mosaic-vgplot example: text and textX labels
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "text and textX labels",
  summary: "Each country's gold-medal count as a text label at its bar tip. text takes a text channel from any column or expression, here a name and a formatted count.",
  section: "Marks",
  tags: ["textX", "text", "barX", "sum", "sort"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/sql/aggregate-functions.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
