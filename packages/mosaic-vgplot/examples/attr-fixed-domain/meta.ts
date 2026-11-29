// mosaic-vgplot example: Fixed or data-driven domain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Fixed or data-driven domain",
  summary: "Brushing precipitation re-counts daily highs in two copies of one histogram. The left y domain follows the data and jumps; the right one is Fixed after the first query and holds still.",
  section: "Plots & attributes",
  tags: ["yDomain", "Fixed", "intervalX", "filterBy", "rectY", "bin"],
  docs: ["repo/docs/api/vgplot/attributes.md", "repo/docs/vgplot/index.md", "repo/docs/api/vgplot/plot.md", "repo/docs/api/core/selection.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
