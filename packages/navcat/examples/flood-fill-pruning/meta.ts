// navcat example: Flood fill pruning
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Flood fill pruning',
  summary:
    'Rooftops count as walkable ground in the generated navmesh, but nobody can climb to them. floodFillNavMesh walks outwards from a seed polygon and returns the reachable and unreachable polygons; the unreachable ones are painted red with createNavMeshPolyHelper.',
  section: 'Post-Processing',
  tags: ['floodFillNavMesh', 'findNearestPoly', 'createNavMeshPolyHelper', 'generateSoloNavMesh'],
  docs: ['repo/README.md', 'repo/blocks/search/flood-fill-nav-mesh.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
