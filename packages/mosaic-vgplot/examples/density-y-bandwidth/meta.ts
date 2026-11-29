// mosaic-vgplot example: densityY bandwidth
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "densityY bandwidth",
  summary: "A smoothed density of 231,083 flight delays, binned in DuckDB and blurred in the browser. Because smoothing runs client-side, the bandwidth slider redraws the curve immediately, with no new query.",
  section: "Density marks",
  tags: ["densityY", "bandwidth", "Param.value", "slider"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
