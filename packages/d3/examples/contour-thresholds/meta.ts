// d3 example: Ways to give thresholds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Ways to give thresholds",
  summary: "contours.thresholds accepts a count, an explicit array, or a threshold generator such as thresholdSturges or thresholdFreedmanDiaconis. The same grid is sliced by each, drawn as outlines so the spacing shows, with the number of levels each produces.",
  section: "d3-contour",
  tags: ["contours.thresholds","thresholdSturges","thresholdScott","thresholdFreedmanDiaconis","contours"],
  docs: ["repo/docs/d3-contour/contour.md","repo/docs/d3-array/bin.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/projection.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
