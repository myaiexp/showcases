// mosaic-vgplot example: rectY with bin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "rectY with bin",
  summary: "A histogram of flight delays: bin() turns the x channel into a SQL binning expression and rectY gets x1 and x2 for each bin. A slider sets the bin count.",
  section: "Marks",
  tags: ["rectY", "bin", "count", "thresholds", "slider"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
