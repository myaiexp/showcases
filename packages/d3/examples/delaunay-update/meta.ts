// d3 example: Updating moving points
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Updating moving points",
  summary: "When points move, write into delaunay.points and call delaunay.update() to rebuild the triangulation in place, then voronoi.update() for the cells; no new Delaunay each frame. Sites sit on springs and a moving disc pushes them aside; the diagram follows at 60 fps, and the pointer steers the disc in the full view.",
  section: "d3-delaunay",
  tags: ["delaunay.points","delaunay.update","voronoi.update","delaunay.voronoi","voronoi.render"],
  docs: ["repo/docs/d3-delaunay/delaunay.md","repo/docs/d3-delaunay/voronoi.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
