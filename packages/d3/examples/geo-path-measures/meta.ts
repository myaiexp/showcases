// d3 example: area, bounds, centroid and measure
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "area, bounds, centroid and measure",
  summary: "For the highlighted country the geoPath methods give its planar answers in pixels: path.bounds draws the bounding box, path.centroid the dot, path.area its area in px squared and path.measure its perimeter length. Hover a country; cards tour a list.",
  section: "d3-geo",
  tags: ["path.area","path.bounds","path.centroid","path.measure","geoPath","geoMercator","projection.fitExtent"],
  docs: ["repo/docs/d3-geo/path.md","repo/docs/d3-geo/cylindrical.md","repo/docs/d3-geo/projection.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
