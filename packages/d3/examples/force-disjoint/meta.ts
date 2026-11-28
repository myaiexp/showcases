// d3 example: Disjoint graphs drift apart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Disjoint graphs drift apart",
  summary: "Separate connected components feel only the many-body repulsion from each other, so they fly out of the picture. A weak forceX and forceY keeps every component near the centre; the toggle removes them and the components escape. Four small graphs with no links between them.",
  section: "d3-force",
  tags: ["forceX","forceY","forceManyBody","forceLink","forceCenter","x.strength"],
  docs: ["repo/docs/d3-force/position.md","repo/docs/d3-force/many-body.md","repo/docs/d3-force/link.md","repo/docs/d3-force/center.md","repo/docs/d3-force/simulation.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
