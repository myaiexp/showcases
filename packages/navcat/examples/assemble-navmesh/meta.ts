// navcat example: Assemble the navmesh
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Assemble the navmesh",
  summary:
    "Step 8, the last of the pipeline. createNavMesh makes an empty navmesh, buildTile adds the BV tree and runtime fields to the tile, addTile links it in, and createNavMeshHelper draws the finished navmesh.",
  section: 'Generation Pipeline',
  tags: ['createNavMesh', 'buildTile', 'addTile', 'NavMeshTileParams', 'createNavMeshHelper'],
  docs: ['repo/README.md', 'repo/src/generate/nav-mesh-tile.ts', 'repo/src/query/nav-mesh.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
