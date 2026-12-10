// navcat example: Remove and add tiles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Remove and add tiles',
  summary:
    'A tiled navmesh can be streamed: removeTile drops the tiles that fall outside a ring round the player and addTile puts them back as it returns. The helper is redrawn each time the set changes.',
  section: 'Post-Processing',
  tags: ['removeTile', 'addTile', 'generateTiledNavMesh', 'NavMeshTile', 'createNavMeshHelper'],
  docs: ['repo/README.md', 'repo/src/generate/nav-mesh-tile.ts', 'repo/blocks/generators/generate-tiled-nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
