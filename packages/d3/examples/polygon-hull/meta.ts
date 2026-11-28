// d3 example: Convex hull of draggable points
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Convex hull of draggable points",
  summary: "polygonHull returns the convex hull of a set of points, in counterclockwise order, or null for fewer than three. Eighteen points orbit slowly (or are dragged in the full view); the hull is drawn live with its polygonArea and polygonLength in the corner.",
  section: "d3-polygon",
  tags: ["polygonHull","polygonArea","polygonLength","drag"],
  docs: ["repo/docs/d3-polygon.md","repo/docs/d3-drag.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
