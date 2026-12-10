// crashcat example: Triangle Mesh Build Options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Triangle Mesh Build Options",
  summary:
    "The same terrain is built with each BVH split strategy and several bvhMaxLeafTris values; the readout shows build time and BVH size while balls roll over the last build.",
  section: "Shapes",
  tags: ["bvhSplitStrategy", "bvhMaxLeafTris", "triangleMeshBvh.BvhSplitStrategy"],
  docs: ["repo/README.md", "repo/src/shapes/triangle-mesh.ts", "repo/src/shapes/utils/triangle-mesh-builder.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
