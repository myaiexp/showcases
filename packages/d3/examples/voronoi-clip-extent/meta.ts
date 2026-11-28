// d3 example: Clipping the Voronoi to bounds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Clipping the Voronoi to bounds",
  summary: "The bounds passed to delaunay.voronoi([xmin, ymin, xmax, ymax]) clip every cell, including the unbounded ones on the hull; voronoi.renderBounds draws the box. The extent breathes between tight and loose and the points stay put.",
  section: "d3-delaunay",
  tags: ["delaunay.voronoi","voronoi.renderBounds","voronoi.xmin","voronoi.xmax","voronoi.update","voronoi.cellPolygon"],
  docs: ["repo/docs/d3-delaunay/voronoi.md","repo/docs/d3-delaunay/delaunay.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
