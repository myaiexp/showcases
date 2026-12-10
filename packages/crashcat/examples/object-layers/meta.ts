// crashcat example: Object layers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Object layers",
  summary:
    "Three object layers on two broadphase layers: crates collide with the terrain and each other, while ghost balls collide with the terrain only and fall straight through the crates.",
  section: "Physics World",
  tags: ["addBroadphaseLayer", "addObjectLayer", "enableCollision", "objectLayer"],
  docs: ["repo/README.md", "repo/src/world-settings.ts", "repo/src/layers.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
