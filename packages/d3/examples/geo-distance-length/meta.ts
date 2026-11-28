// d3 example: geoDistance and geoLength against a flat map
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "geoDistance and geoLength against a flat map",
  summary: "Two cities on a Mercator map: the shortest route is a great circle, which geoPath draws as a curve for a two-point LineString, while a ruler on the flat map is a straight line that looks shorter and is not. geoDistance gives the angle between them, geoLength a route's total length; both are shown in kilometres.",
  section: "d3-geo",
  tags: ["geoDistance","geoLength","geoMercator","geoPath","geoInterpolate"],
  docs: ["repo/docs/d3-geo/math.md","repo/docs/d3-geo/cylindrical.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/projection.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
