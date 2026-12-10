// crashcat example: Triangle Mesh Terrain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Triangle Mesh Terrain",
  summary:
    "A heightfield generated in code becomes a static triangle mesh, and balls, boxes and capsules roll and settle across its hills.",
  section: "Shapes",
  tags: ["triangleMesh.create", "positions", "indices"],
  docs: ["repo/README.md", "repo/src/shapes/triangle-mesh.ts", "repo/docs/shapes.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
