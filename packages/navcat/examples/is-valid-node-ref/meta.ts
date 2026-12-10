// navcat example: Stale node refs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Stale node refs',
  summary:
    'Node refs saved from findRandomPoint on a tiled navmesh. Removing a tile with removeTile invalidates its refs, and addTile does not bring them back: the tile gets a new sequence number. isValidNodeRef colours each saved dot.',
  section: 'Advanced APIs',
  tags: ['isValidNodeRef', 'removeTile', 'addTile', 'getTileAt', 'worldToTilePosition', 'generateTiledNavMesh'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-api.ts', 'repo/src/query/node.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
