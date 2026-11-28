// d3 example: True area against projected area
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "True area against projected area",
  summary: "geoArea measures a shape on the sphere; path.area measures it after a projection. For the twelve largest countries, bars compare each one's share of the total in both. Mercator inflates the high-latitude countries; Equal Earth, being equal-area, tracks the truth. The projection select (or the card's cycle) swaps them.",
  section: "d3-geo",
  tags: ["geoArea","path.area","geoMercator","geoEqualEarth","geoEquirectangular","geoPath"],
  docs: ["repo/docs/d3-geo/math.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/cylindrical.md","repo/docs/d3-geo/projection.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
