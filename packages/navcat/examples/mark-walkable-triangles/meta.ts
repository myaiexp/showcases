// navcat example: Mark walkable triangles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Mark walkable triangles",
  summary:
    "Step 1 of the pipeline. markWalkableTriangles gives each input triangle the walkable area id or leaves it at 0 by its slope, and createTriangleAreaIdsHelper paints the result; the slider moves the limit.",
  section: 'Generation Pipeline',
  tags: ['markWalkableTriangles', 'createTriangleAreaIdsHelper', 'WALKABLE_AREA'],
  docs: ['repo/README.md', 'repo/src/generate/input-triangle-mesh.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
