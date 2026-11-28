// d3 example: forceRadial rings
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "forceRadial rings",
  summary: "forceRadial(radius, x, y) pulls every node toward a circle around a centre. Giving each group its own radius, with forceCollide to stop overlap, builds concentric rings; the ring radii pulse and the strength is adjustable.",
  section: "d3-force",
  tags: ["forceRadial","radial.radius","radial.strength","radial.x","radial.y","forceCollide"],
  docs: ["repo/docs/d3-force/position.md","repo/docs/d3-force/collide.md","repo/docs/d3-force/simulation.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
