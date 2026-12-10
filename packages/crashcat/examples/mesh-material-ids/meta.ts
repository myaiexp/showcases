// crashcat example: Material Ids on a Mesh
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Material Ids on a Mesh",
  summary:
    "A ramp built as a triangle mesh with materialIndices has an icy and a grippy section; the listener reads manifold.materialIdA/B and sets the friction, so a box speeds up and slows down.",
  section: "Listener",
  tags: ["materialIndices", "manifold.materialIdA", "settings.combinedFriction"],
  docs: ["repo/README.md", "repo/src/listener.ts", "repo/src/manifold/manifold.ts", "repo/src/shapes/triangle-mesh.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
