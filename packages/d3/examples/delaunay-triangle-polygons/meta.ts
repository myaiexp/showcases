// d3 example: Triangles as polygons
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Triangles as polygons",
  summary: "delaunay.trianglePolygons() yields every triangle as an array of vertices, ready for SVG. Each triangle is shaded by its area (polygonArea) and by how far it sits from the centre, so thin hull slivers and fat interior triangles stand apart. The sites jitter and the SVG is rebuilt with a data join.",
  section: "d3-delaunay",
  tags: ["delaunay.trianglePolygons","delaunay.trianglePolygon","polygonArea","polygonCentroid","selection.join"],
  docs: ["repo/docs/d3-delaunay/delaunay.md","repo/docs/d3-polygon.md","repo/docs/d3-selection/joining.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
