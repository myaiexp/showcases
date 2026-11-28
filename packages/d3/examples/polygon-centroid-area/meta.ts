// d3 example: Centroid and signed area
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Centroid and signed area",
  summary: "polygonCentroid is the centre of mass of the enclosed area, which is not the mean of the vertices; polygonArea is signed, positive when the vertices run in one direction and negative in the other. A star's inner radius oscillates and the vertex mean (grey) separates from the true centroid (gold) as the shape turns lopsided.",
  section: "d3-polygon",
  tags: ["polygonCentroid","polygonArea","polygonLength"],
  docs: ["repo/docs/d3-polygon.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
