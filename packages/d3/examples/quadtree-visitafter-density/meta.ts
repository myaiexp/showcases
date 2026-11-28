// d3 example: visitAfter: aggregates per cell
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "visitAfter: aggregates per cell",
  summary: "quadtree.visitAfter walks children before parents, so a callback can total what is beneath it: each cell here gets a count of the points in its subtree and a centre of mass, the Barnes-Hut trick. Cells are shaded by density at the chosen depth, with their centres of mass drawn as dots; depth is a slider and sweeps in the card.",
  section: "d3-quadtree",
  tags: ["quadtree.visitAfter","quadtree.visit","quadtree.addAll","quadtree.extent","scaleSequential"],
  docs: ["repo/docs/d3-quadtree.md","repo/docs/d3-scale/sequential.md","repo/docs/d3-scale-chromatic/sequential.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
