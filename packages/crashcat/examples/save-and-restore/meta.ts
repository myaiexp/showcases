// crashcat example: Save and restore a world
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Save and restore a world",
  summary:
    "The whole world, bodies, contacts and solver caches, goes into JSON.stringify; JSON.parse brings it back later and the simulation carries on from there.",
  section: "Worlds and Serialization",
  tags: ["JSON.stringify(world)", "JSON.parse", "world.bodies.pool"],
  docs: ["repo/README.md", "repo/src/world.ts", "repo/src/body/bodies.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
