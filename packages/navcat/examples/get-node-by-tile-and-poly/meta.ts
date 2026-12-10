// navcat example: Sweeping a tile's polygons
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sweeping a tile\'s polygons',
  summary:
    'The other way to reach a node: getNodeByTileAndPoly turns a tile and a polygon index into the node. The example walks every index of the tile in order, lighting each polygon as it is visited.',
  section: 'Advanced APIs',
  tags: ['getNodeByTileAndPoly', 'NavMeshTile', 'createNavMeshPolyHelper'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-api.ts', 'repo/src/query/nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
