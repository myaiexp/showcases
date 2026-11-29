// mosaic-vgplot example: contour thresholds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "contour thresholds",
  summary: "Contour lines of flight delay against distance, filled by density. The thresholds slider changes how many levels the height field is cut into, again with no new query.",
  section: "Density marks",
  tags: ["contour", "thresholds", "fill", "slider"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
