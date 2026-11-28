// d3 example: geoPath to SVG, with point radius
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "geoPath to SVG, with point radius",
  summary: "geoPath(projection) turns GeoJSON into SVG path data: countries are polygons, and the fifteen cities are Point features whose circles are sized by path.pointRadius. The radius pulses, which re-renders every city's path string each frame; the projection and sphere outline come from geoNaturalEarth1.",
  section: "d3-geo",
  tags: ["geoPath","path.pointRadius","geoNaturalEarth1","geoGraticule10","projection.fitSize","selection.join"],
  docs: ["repo/docs/d3-geo/path.md","repo/docs/d3-geo/cylindrical.md","repo/docs/d3-geo/projection.md","repo/docs/d3-geo/shape.md","repo/docs/d3-selection/joining.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
