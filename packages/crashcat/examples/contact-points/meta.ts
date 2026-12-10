// crashcat example: Contact Points and Normals
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Contact Points and Normals",
  summary:
    "Boxes land and slide on a ramp while spheres mark each manifold's contact points on A (red) and on B (cyan) and lines show the normal, kept up to date by onContactAdded and onContactPersisted.",
  section: "Listener",
  tags: ["onContactAdded", "onContactPersisted", "onContactRemoved", "getWorldSpaceContactPointOnA", "getWorldSpaceContactPointOnB", "manifold.worldSpaceNormal"],
  docs: ["repo/README.md", "repo/src/listener.ts", "repo/src/manifold/manifold.ts", "repo/docs/listeners.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
