// d3 example: Cylindrical projections and their distortion
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Cylindrical projections and their distortion",
  summary: "Equirectangular, Mercator, transverse Mercator, Equal Earth and Natural Earth, each with a ring of Tissot indicatrices: geoCircle draws circles of equal angular radius, so the shape each projection turns them into shows its distortion. Equal-area ones keep the areas, Mercator keeps the shapes.",
  section: "d3-geo",
  tags: ["geoEquirectangular","geoMercator","geoTransverseMercator","geoEqualEarth","geoNaturalEarth1","geoCircle","circle.center","circle.radius","geoGraticule10"],
  docs: ["repo/docs/d3-geo/cylindrical.md","repo/docs/d3-geo/projection.md","repo/docs/d3-geo/shape.md","repo/docs/d3-geo/path.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
