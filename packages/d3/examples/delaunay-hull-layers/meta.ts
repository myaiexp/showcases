// d3 example: Peeling convex hulls
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Peeling convex hulls",
  summary: "delaunay.hull lists the points on the convex hull, hullPolygon returns it as a closed polygon, and renderHull strokes it. Removing the hull's points and rebuilding, again and again, peels the cloud into nested layers like an onion.",
  section: "d3-delaunay",
  tags: ["delaunay.hull","delaunay.hullPolygon","delaunay.renderHull","Delaunay.from","polygonArea"],
  docs: ["repo/docs/d3-delaunay/delaunay.md","repo/docs/d3-polygon.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
