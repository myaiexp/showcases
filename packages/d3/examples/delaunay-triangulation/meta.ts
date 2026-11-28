// d3 example: Delaunay triangulation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Delaunay triangulation",
  summary: "Delaunay.from builds the triangulation of scattered points; delaunay.render strokes every edge and renderPoints draws the sites. A highlight walks triangle by triangle with renderTriangle(i). The point count changes as the card cycles.",
  section: "d3-delaunay",
  tags: ["Delaunay.from","delaunay.render","delaunay.renderPoints","delaunay.renderTriangle","delaunay.triangles","delaunay.hull"],
  docs: ["repo/docs/d3-delaunay/delaunay.md","repo/docs/d3-delaunay.md","repo/docs/d3-random.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
