// crashcat example: Dynamic Triangle Mesh
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Dynamic Triangle Mesh",
  summary:
    "An open-topped box built from triangles is a dynamic body thanks to massPropertiesOverride, and catches falling balls; the docs advise convex hulls or compounds instead.",
  section: "Shapes",
  tags: ["triangleMesh.create", "massPropertiesOverride", "massProperties.setMassAndInertiaOfSolidBox"],
  docs: ["repo/README.md", "repo/src/shapes/triangle-mesh.ts", "repo/src/body/mass-properties.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
