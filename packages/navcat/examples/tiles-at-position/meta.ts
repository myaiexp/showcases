// navcat example: Finding the tile under a point
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Finding the tile under a point',
  summary:
    'A plaza built as a grid of tiles with generateTiledNavMesh. worldToTilePosition turns the probe position into tile coordinates, getTileAt fetches that tile, and queryPolygonsInTile lists its polygons near the probe.',
  section: 'Advanced APIs',
  tags: ['worldToTilePosition', 'getTileAt', 'queryPolygonsInTile', 'generateTiledNavMesh', 'createNavMeshTileHelper'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-api.ts', 'repo/blocks/generators/generate-tiled-nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
