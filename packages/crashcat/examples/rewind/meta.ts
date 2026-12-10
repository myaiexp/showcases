// crashcat example: Rewinding with snapshots
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Rewinding with snapshots",
  summary:
    "A ball smashes a pyramid while the world is saved as JSON every 0.2 s; rewinding restores the snapshots newest first, running the crash backwards.",
  section: "Worlds and Serialization",
  tags: ["JSON.stringify(world)", "JSON.parse", "world.bodies.pool"],
  docs: ["repo/README.md", "repo/src/world.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
