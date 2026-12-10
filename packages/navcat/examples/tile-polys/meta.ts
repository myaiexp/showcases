// navcat example: Tile polygons and detail mesh
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Tile polygons and detail mesh",
  summary:
    "Step 7 of the pipeline. polyMeshToTilePolys works out which polygon borders which across each edge, and polyMeshDetailToTileDetailMesh rewrites the detail mesh to match; lines join the centres of neighbouring polygons and orange edges have no neighbour.",
  section: 'Generation Pipeline',
  tags: ['polyMeshToTilePolys', 'polyMeshDetailToTileDetailMesh', 'NavMeshPoly', 'neis'],
  docs: ['repo/README.md', 'repo/src/generate/nav-mesh-tile.ts', 'repo/src/generate/poly-neighbours.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
