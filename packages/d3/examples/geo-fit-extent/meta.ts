// d3 example: fitExtent, fitSize, fitWidth, fitHeight
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "fitExtent, fitSize, fitWidth, fitHeight",
  summary: "The fit methods choose scale and translate so a GeoJSON object fills a box. fitExtent takes a padded rectangle, fitSize a width and height, fitWidth keeps the width and sets the height from the object's shape, fitHeight does the reverse. The card flips through countries and methods; the box outline shows the extent.",
  section: "d3-geo",
  tags: ["projection.fitExtent","projection.fitSize","projection.fitWidth","projection.fitHeight","geoMercator","geoPath","path.bounds"],
  docs: ["repo/docs/d3-geo/projection.md","repo/docs/d3-geo/cylindrical.md","repo/docs/d3-geo/path.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
