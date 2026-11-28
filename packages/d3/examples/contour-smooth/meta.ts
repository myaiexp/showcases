// d3 example: Smooth or stepped contours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Smooth or stepped contours",
  summary: "contours.smooth(false) leaves the polygons on the grid's pixel steps; contours.smooth(true), the default, linearly interpolates the crossing of each threshold between cells. A moving split view shows both on the same grid, so every edge of the blocky version has a smooth twin.",
  section: "d3-contour",
  tags: ["contours.smooth","contours","contours.size","geoPath"],
  docs: ["repo/docs/d3-contour/contour.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/projection.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
