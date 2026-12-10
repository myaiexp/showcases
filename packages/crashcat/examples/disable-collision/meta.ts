// crashcat example: Turning layer collisions off
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Turning layer collisions off",
  summary:
    "A trapdoor on its own object layer: disableCollision between it and the balls' layer, applied to the live world settings, drops them through; enableCollision closes it again.",
  section: "Physics World",
  tags: ["disableCollision", "enableCollision", "world.settings", "rigidBody.wakeInAABB"],
  docs: ["repo/README.md", "repo/src/world-settings.ts", "repo/src/layers.ts", "repo/src/body/rigid-body.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
