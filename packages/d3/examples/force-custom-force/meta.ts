// d3 example: Writing your own force
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Writing your own force",
  summary: "A force is just a function of alpha that nudges node velocities, optionally with an initialize(nodes) method. This cluster force pulls each node toward its group's centroid; a second one is a soft wall that bounces nodes back inside a box. Both register with simulation.force(name, fn).",
  section: "d3-force",
  tags: ["simulation.force","force.initialize","forceSimulation","forceCollide","node.vx","node.vy"],
  docs: ["repo/docs/d3-force/simulation.md","repo/docs/d3-force/collide.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
