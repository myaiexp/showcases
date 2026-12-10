// navcat example: Tiled navmesh
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tiled navmesh',
  summary:
    'generateTiledNavMesh cuts a courtyard into a grid of 7.2 m tiles and builds one navmesh tile for each; every tile is drawn with its own createNavMeshTileHelper, and its footprint marks the seams.',
  section: 'Generation Presets',
  tags: ['generateTiledNavMesh', 'TiledNavMeshOptions', 'tileSizeVoxels', 'createNavMeshTileHelper'],
  docs: ['repo/README.md', 'repo/blocks/generators/generate-tiled-nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
