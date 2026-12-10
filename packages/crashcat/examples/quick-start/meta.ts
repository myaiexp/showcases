// crashcat example: The quick start
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The quick start",
  summary:
    "The README quick start written out: registerAll, two broadphase and two object layers, createWorld, a static ground and a stack of five dynamic boxes stepped every frame.",
  section: "Quick Start",
  tags: ["registerAll", "createWorldSettings", "addBroadphaseLayer", "addObjectLayer", "enableCollision", "createWorld", "rigidBody.create", "updateWorld"],
  docs: ["repo/README.md", "repo/docs/quick-start.ts", "repo/src/world-settings.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
