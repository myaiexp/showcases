// crashcat example: A world inside a ship
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A world inside a ship",
  summary:
    "A rolling kinematic hull lives in one world; the cargo in its hold lives in a second world in ship coordinates, whose gravity is world gravity turned by the inverse of the roll.",
  section: "Worlds and Serialization",
  tags: ["createWorld", "rigidBody.moveKinematic", "worldSettings.gravity"],
  docs: ["repo/README.md", "repo/src/world.ts", "repo/src/body/rigid-body.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
