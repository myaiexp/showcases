// d3 example: geoContains: a dot map of the land
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "geoContains: a dot map of the land",
  summary: "geoContains(object, point) tells whether a lon-lat point lies inside a polygon on the sphere. A grid of points is tested one latitude row at a time against the land, and the ones inside light up: the continents appear dot by dot, in any projection. The slider sets the grid spacing in degrees.",
  section: "d3-geo",
  tags: ["geoContains","geoEqualEarth","geoGraticule10","geoPath","geoCircle"],
  docs: ["repo/docs/d3-geo/math.md","repo/docs/d3-geo/cylindrical.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/shape.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
