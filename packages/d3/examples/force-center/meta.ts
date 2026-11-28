// d3 example: forceCenter keeps the average in place
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "forceCenter keeps the average in place",
  summary: "forceCenter(x, y) shifts all nodes so their mean sits at a point, without adding any velocity. Collision keeps the bubbles apart; moving the centre with center.x and center.y carries the whole pack, while center.strength controls how fast it follows. The pointer moves the centre in the full view.",
  section: "d3-force",
  tags: ["forceCenter","center.x","center.y","center.strength","forceCollide","forceSimulation"],
  docs: ["repo/docs/d3-force/center.md","repo/docs/d3-force/collide.md","repo/docs/d3-force/simulation.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
