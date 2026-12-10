// crashcat example: Penetration Depth
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Penetration Depth",
  summary:
    "Balls dropped from 1, 3, 6 and 10 metres report manifold.penetrationDepth and their closing speed at the moment of impact in onContactAdded.",
  section: "Listener",
  tags: ["manifold.penetrationDepth", "numContactPoints"],
  docs: ["repo/README.md", "repo/src/listener.ts", "repo/src/manifold/manifold.ts", "repo/docs/listeners.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
