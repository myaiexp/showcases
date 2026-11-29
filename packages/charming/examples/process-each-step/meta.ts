// charming example: each: stepping the physics per datum
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "each: stepping the physics per datum",
  summary:
    "cm.each calls a function for every datum and keeps the data, which makes it the natural place to advance a simulation. Balls hold a location and a velocity as vectors; each frame the flow's each step adds gravity and the velocity, bounces off the walls, and then the same flow draws them.",
  section: "Process",
  tags: ["cm.each", "flow.process", "cm.vec", "flow.data"],
  docs: ["repo/docs/process.md", "repo/docs/vector.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
