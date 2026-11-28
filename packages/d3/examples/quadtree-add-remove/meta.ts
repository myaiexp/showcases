// d3 example: add, remove and cover
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "add, remove and cover",
  summary: "A quadtree grows as points are added: quadtree.add expands the root with cover when a point falls outside its extent, and quadtree.remove takes one out again. A trail of points spirals outwards, the root square doubling each time it is covered; size and extent are printed. Click to add a point, double-click to remove the nearest.",
  section: "d3-quadtree",
  tags: ["quadtree","quadtree.add","quadtree.remove","quadtree.cover","quadtree.extent","quadtree.size","quadtree.find","quadtree.visit"],
  docs: ["repo/docs/d3-quadtree.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
