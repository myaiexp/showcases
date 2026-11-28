// d3 example: D3's API as a force graph
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "D3's API as a force graph",
  summary: "The documented API index becomes a graph: 30 modules around the hub d3, their topics as satellites, and links from forceLink. Charge scales with the number of symbols a node documents (many-body strength as a function), collision keeps the labels' discs apart, and dragging a module pulls its topics along.",
  section: "d3-force",
  tags: ["forceSimulation","forceLink","forceManyBody","forceCollide","forceCenter","hierarchy.links","hierarchy.descendants","drag"],
  docs: ["repo/docs/d3-force/simulation.md","repo/docs/d3-force/link.md","repo/docs/d3-force/many-body.md","repo/docs/d3-force/collide.md","repo/docs/d3-force/center.md","repo/docs/d3-hierarchy/hierarchy.md","repo/docs/d3-drag.md","repo/docs/api.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
