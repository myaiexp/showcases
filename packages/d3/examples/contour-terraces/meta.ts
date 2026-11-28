// d3 example: Terraced volcano from single contours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Terraced volcano from single contours",
  summary: "contours.contour(values, threshold) computes one level without the whole array. Each level is drawn on its own plane, lifted by its height, so the volcano becomes a stack of terraces. A slider tilts the stack.",
  section: "d3-contour",
  tags: ["contours.contour","contours.size","geoPath","geoTransform","scaleLinear"],
  docs: ["repo/docs/d3-contour/contour.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/projection.md","repo/docs/d3-geo/stream.md","repo/docs/d3-scale/linear.md","repo/docs/d3-array/ticks.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
