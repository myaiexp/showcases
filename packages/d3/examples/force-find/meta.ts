// d3 example: simulation.find: the node under the pointer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "simulation.find: the node under the pointer",
  summary: "simulation.find(x, y, radius) returns the closest node within a radius, or undefined. Hover a drifting swarm: the found node and its search circle light up, and nodes beyond the radius are ignored. Cards move a ghost pointer through the swarm.",
  section: "d3-force",
  tags: ["simulation.find","forceSimulation","forceCollide","forceCenter","forceManyBody"],
  docs: ["repo/docs/d3-force/simulation.md","repo/docs/d3-force/collide.md","repo/docs/d3-force/many-body.md","repo/docs/d3-force/center.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
