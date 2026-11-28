// d3 example: Collisions: radius, strength, iterations
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Collisions: radius, strength, iterations",
  summary: "forceCollide treats each node as a circle and pushes overlapping ones apart. Radius comes from the data; strength sets how firmly overlaps are resolved each tick and iterations how many passes it makes. Weak, single-pass collision lets bubbles overlap; a pointer pushes the pack.",
  section: "d3-force",
  tags: ["forceCollide","collide.radius","collide.strength","collide.iterations","forceX","forceY"],
  docs: ["repo/docs/d3-force/collide.md","repo/docs/d3-force/position.md","repo/docs/d3-force/simulation.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
