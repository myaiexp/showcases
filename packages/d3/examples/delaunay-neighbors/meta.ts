// d3 example: Neighbours by hops
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Neighbours by hops",
  summary: "delaunay.neighbors(i) yields the sites that share an edge with i. Repeatedly expanding it is a breadth-first search over the triangulation: rings of hop distance spread out from a starting site, coloured by ring. Click a site to restart; cards restart at random.",
  section: "d3-delaunay",
  tags: ["delaunay.neighbors","voronoi.neighbors","voronoi.cellPolygon","delaunay.find","Delaunay.from"],
  docs: ["repo/docs/d3-delaunay/delaunay.md","repo/docs/d3-delaunay/voronoi.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
