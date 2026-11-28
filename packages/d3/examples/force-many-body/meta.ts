// d3 example: Many-body: attract, repel, theta, range
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Many-body: attract, repel, theta, range",
  summary: "forceManyBody applies a charge between every pair of nodes: negative strength repels, positive attracts. theta trades accuracy for speed in the Barnes-Hut approximation, and distanceMin and distanceMax bound the range where the force acts. The card sweeps the strength through zero.",
  section: "d3-force",
  tags: ["forceManyBody","manyBody.strength","manyBody.theta","manyBody.distanceMin","manyBody.distanceMax","forceCenter"],
  docs: ["repo/docs/d3-force/many-body.md","repo/docs/d3-force/center.md","repo/docs/d3-force/simulation.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
