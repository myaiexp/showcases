// d3 example: geoPath on canvas: a choropleth by area
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "geoPath on canvas: a choropleth by area",
  summary: "With a canvas context, geoPath draws straight into it instead of making strings. Every country is filled by its spherical geoArea on a sequential scale; a cut-off sweeps up the range and countries below it fade out, so the map redraws about 170 shapes a frame. The full view lets you set the cut-off yourself.",
  section: "d3-geo",
  tags: ["geoPath","path.context","geoArea","geoEqualEarth","scaleSequentialQuantile","projection.fitSize"],
  docs: ["repo/docs/d3-geo/path.md","repo/docs/d3-geo/math.md","repo/docs/d3-geo/cylindrical.md","repo/docs/d3-geo/projection.md","repo/docs/d3-scale/sequential.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
