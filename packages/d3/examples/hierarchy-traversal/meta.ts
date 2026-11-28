// d3 example: Traversal orders
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Traversal orders",
  summary: "node.each visits breadth-first, eachBefore parents before children (pre-order) and eachAfter children before parents (post-order). A small tree from the API index lights up in the order a callback would see it, with the visit number written on each node; node.leaves picks out the endpoints.",
  section: "d3-hierarchy",
  tags: ["node.each","node.eachBefore","node.eachAfter","node.leaves","node.descendants","tree","hierarchy"],
  docs: ["repo/docs/d3-hierarchy/hierarchy.md","repo/docs/d3-hierarchy/tree.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
