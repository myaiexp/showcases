// d3 example: clipExtent: a window on the map
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "clipExtent: a window on the map",
  summary: "projection.clipExtent([[x0, y0], [x1, y1]]) clips the projected geometry to a rectangle (internally geoClipRectangle), without changing scale or position. Here a window sweeps across a Mercator world and only what falls inside is drawn, with the extent outlined; projection.clipExtent(null) removes it.",
  section: "d3-geo",
  tags: ["projection.clipExtent","geoClipRectangle","geoMercator","geoPath","geoGraticule10"],
  docs: ["repo/docs/d3-geo/projection.md","repo/docs/d3-geo/cylindrical.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/shape.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
