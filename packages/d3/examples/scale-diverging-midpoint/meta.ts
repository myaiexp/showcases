// d3 example: Diverging scale: moving the midpoint
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Diverging scale: moving the midpoint",
  summary: "scaleDiverging takes three domain values, with the middle one pinned to the interpolator's neutral colour. Slide the pivot across the volcano's heights and the red and blue halves rebalance.",
  section: "d3-scale",
  tags: ["scaleDiverging","diverging.interpolator","diverging.domain","interpolateRdBu","scaleDivergingSymlog"],
  docs: [
    "repo/docs/d3-scale/diverging.md",
    "repo/docs/d3-scale-chromatic/diverging.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
