// navcat example: Polygon mesh
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Polygon mesh",
  summary:
    "Step 6 of the pipeline. buildPolyMesh triangulates the simplified contours and merges the triangles into convex polygons of up to maxVerticesPerPoly corners; createPolyMeshHelper draws them.",
  section: 'Generation Pipeline',
  tags: ['buildPolyMesh', 'PolyMesh', 'maxVerticesPerPoly', 'createPolyMeshHelper'],
  docs: ['repo/README.md', 'repo/src/generate/poly-mesh.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
