// navcat example: Hand-authored navmesh
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hand-authored navmesh',
  summary:
    'A navmesh needs no generation at all. Eight quads round a hole are written out as vertices and indices, polygonsToNavMeshTilePolys finds their neighbours, polysToTileDetailMesh adds a detail fan, and buildTile and addTile make it queryable: findPath routes round the hole.',
  section: 'External and Saved NavMeshes',
  tags: ['polygonsToNavMeshTilePolys', 'polysToTileDetailMesh', 'buildTile', 'addTile', 'createNavMesh', 'findPath'],
  docs: ['repo/README.md', 'repo/src/generate/nav-mesh-tile.ts', 'repo/src/query/nav-mesh-api.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
