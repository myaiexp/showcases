// crashcat example: Shapes as JSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Shapes as JSON",
  summary:
    "A triangle mesh is built once, serialized with JSON.stringify and revived with JSON.parse; the revived copy needs no build step and behaves identically.",
  section: "Shapes",
  tags: ["JSON.stringify", "JSON.parse", "triangleMesh.create"],
  docs: ["repo/README.md", "repo/src/shapes/triangle-mesh.ts", "repo/docs/shapes.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
