// d3 example: forceX and forceY sort bubbles into groups
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "forceX and forceY sort bubbles into groups",
  summary: "forceX and forceY pull each node toward a target coordinate, computed per node from its data. Moving the targets re-sorts the same bubbles: one cluster, columns by group, a grid by group and size. strength sets how firmly they are held there.",
  section: "d3-force",
  tags: ["forceX","forceY","x.x","y.y","x.strength","y.strength","forceCollide"],
  docs: ["repo/docs/d3-force/position.md","repo/docs/d3-force/collide.md","repo/docs/d3-force/simulation.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
