// d3 example: Polygons that become a circle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Polygons that become a circle",
  summary: "A regular n-gon inscribed in the unit circle has polygonArea and polygonLength that creep toward π and 2π as n grows. The polygon is drawn over the circle and the two numbers are compared with the true values; n counts up in the card and is a slider in the full view.",
  section: "d3-polygon",
  tags: ["polygonArea","polygonLength"],
  docs: ["repo/docs/d3-polygon.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
