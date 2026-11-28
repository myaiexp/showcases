// d3 example: Brushing with visit and pruning
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Brushing with visit and pruning",
  summary: "quadtree.visit walks the cells top-down and a callback returning true skips a whole subtree. A selection rectangle prunes every cell that cannot overlap it, so only a few hundred of thousands of points are tested; visited cells and selected points are counted. Drag a rectangle; cards sweep one.",
  section: "d3-quadtree",
  tags: ["quadtree.visit","quadtree.addAll","quadtree.x","quadtree.y","quadtree.size","quadtree.root","quadtree.data"],
  docs: ["repo/docs/d3-quadtree.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
