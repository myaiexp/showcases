// d3 example: Voronoi cells from the same points
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Voronoi cells from the same points",
  summary: "delaunay.voronoi() turns the triangulation into its dual: one cell per site, found with cellPolygons and filled by index, with voronoi.render for the shared edges and the Delaunay edges dashed on top. A toggle hides the Delaunay overlay.",
  section: "d3-delaunay",
  tags: ["delaunay.voronoi","voronoi.cellPolygons","voronoi.render","voronoi.renderBounds","delaunay.render","voronoi.circumcenters"],
  docs: ["repo/docs/d3-delaunay/voronoi.md","repo/docs/d3-delaunay/delaunay.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
