// navcat example: Navmesh tile helper
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Navmesh tile helper",
  summary:
    "createNavMeshTileHelper draws one tile of a tiled navmesh with its polygons, detail triangles and edges, while the rest of the level stays plain. The slider steps through the tiles.",
  section: 'Debug Utilities',
  tags: ['createNavMeshTileHelper', 'NavMeshTile', 'generateTiledNavMesh'],
  docs: ['repo/README.md', 'repo/src/debug.ts', 'repo/three/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
