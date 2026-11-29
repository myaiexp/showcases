// charming example: Polygon from a group of points
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Polygon from a group of points",
  summary:
    "When each datum is one point, a polygon is drawn through the whole group's x and y values. The data is a list of angles, so changing its length changes the number of sides: the shape steps from triangle to octagon and back while spinning.",
  section: "Shape",
  tags: ["cm.polygon", "x", "y", "fill", "stroke"],
  docs: ["repo/docs/shape.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
