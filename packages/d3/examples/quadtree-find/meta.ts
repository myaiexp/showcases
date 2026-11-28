// d3 example: Nearest point with quadtree.find
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Nearest point with quadtree.find",
  summary: "A quadtree partitions the plane so a nearest-neighbour query skips most points. quadtree.find(x, y, radius) returns the closest datum within a radius; the cell outlines come from quadtree.visit. Move the pointer over 3,000 points: the hit and its search radius are drawn, and cards move a ghost pointer.",
  section: "d3-quadtree",
  tags: ["quadtree","quadtree.find","quadtree.visit","quadtree.addAll","quadtree.x","quadtree.y","quadtree.extent"],
  docs: ["repo/docs/d3-quadtree.md","repo/docs/d3-random.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
