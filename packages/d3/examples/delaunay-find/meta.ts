// d3 example: Finding the nearest point
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Finding the nearest point",
  summary: "delaunay.find(x, y) walks the triangulation to the nearest site without scanning all of them, and passing the previous answer as i speeds it up further. Move the pointer over 800 points: the nearest one and its Voronoi cell light up. Cards move a ghost pointer.",
  section: "d3-delaunay",
  tags: ["delaunay.find","voronoi.renderCell","voronoi.contains","Delaunay.from","delaunay.renderPoints"],
  docs: ["repo/docs/d3-delaunay/delaunay.md","repo/docs/d3-delaunay/voronoi.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
